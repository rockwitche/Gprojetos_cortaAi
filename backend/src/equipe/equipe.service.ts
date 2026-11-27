import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { randomBytes, createHash } from 'node:crypto';
import * as bcrypt from 'bcrypt';
import { Prisma } from '../generated/prisma';
import { PrismaService } from '../prisma/prisma.service';
import { feature } from '../plano/plan-access';

// Credenciais ficam em outra tabela para não aparecer nas consultas públicas de barbeiros.
export async function emitirCredenciais(
  tx: Prisma.TransactionClient,
  barbeiroId: string,
) {
  const senha = randomBytes(12).toString('base64url');
  const senhaHash = await bcrypt.hash(senha, 12);
  const acesso = await tx.acessoEquipe.upsert({
    where: { barbeiroId },
    create: {
      barbeiroId,
      usuario: 'barb-' + randomBytes(8).toString('hex'),
      senhaHash,
    },
    update: {
      senhaHash,
      provisoria: true,
      sessaoHash: null,
      sessaoExpira: null,
    },
    select: { usuario: true },
  });
  return { usuario: acesso.usuario, senha };
}

const identificacao = {
  id: true,
  nome: true,
  barbeariaId: true,
  barbearia: { select: { nome: true, ownerId: true } },
} as const;

export const duracaoSessao = 8 * 60 * 60 * 1000;
const hash = (valor: string) =>
  createHash('sha256').update(valor).digest('hex');
const loginInvalido = () =>
  new UnauthorizedException('Usuário ou senha incorretos.');

@Injectable()
export class EquipeService {
  constructor(private db: PrismaService) {}

  async login(usuario: string, senha: string, novaSenha?: string) {
    const acesso = await this.db.acessoEquipe.findUnique({
      where: { usuario: usuario.trim().toLowerCase() },
      include: { barbeiro: { select: { ativo: true } } },
    });
    if (
      !acesso?.barbeiro.ativo ||
      !(await bcrypt.compare(senha, acesso.senhaHash))
    )
      throw loginInvalido();
    if (acesso.provisoria && !novaSenha) return { trocarSenha: true } as const;
    if (
      novaSenha &&
      (!acesso.provisoria ||
        novaSenha === senha ||
        Buffer.byteLength(novaSenha) > 72)
    ) {
      throw new BadRequestException(
        'Escolha uma senha pessoal diferente da provisória, com até 72 bytes.',
      );
    }
    const token = randomBytes(32).toString('hex');
    // Uma redefinição simultânea pelo dono invalida também este login em andamento.
    const updated = await this.db.acessoEquipe.updateMany({
      where: { barbeiroId: acesso.barbeiroId, senhaHash: acesso.senhaHash },
      data: {
        ...(novaSenha
          ? { senhaHash: await bcrypt.hash(novaSenha, 12), provisoria: false }
          : {}),
        sessaoHash: hash(token),
        sessaoExpira: new Date(Date.now() + duracaoSessao),
      },
    });
    if (!updated.count) throw loginInvalido();
    return { token } as const;
  }

  async identificar(token?: string) {
    if (!token || !/^[a-f0-9]{64}$/.test(token))
      throw new UnauthorizedException();
    const acesso = await this.db.acessoEquipe.findFirst({
      where: {
        sessaoHash: hash(token),
        sessaoExpira: { gt: new Date() },
        provisoria: false,
        barbeiro: { ativo: true },
      },
      select: { barbeiro: { select: identificacao } },
    });
    if (!acesso) throw new UnauthorizedException();
    return acesso.barbeiro;
  }

  async sair(token: string) {
    await this.db.acessoEquipe.updateMany({
      where: { sessaoHash: hash(token) },
      data: { sessaoHash: null, sessaoExpira: null },
    });
  }

  agenda(barbeiroId: string, data: string) {
    return this.db.agendamento.findMany({
      where: { barbeiroId, data },
      orderBy: { horario: 'asc' },
      select: {
        id: true,
        horario: true,
        status: true,
        nomeCliente: true,
        telefoneCliente: true,
        servico: { select: { nome: true } },
      },
    });
  }

  async atualizar(
    barbeiroId: string,
    id: string,
    status: 'CONFIRMADO' | 'CANCELADO' | 'CONCLUIDO',
  ) {
    const resultado = await this.db.agendamento.updateMany({
      where: { id, barbeiroId },
      data: { status },
    });
    if (!resultado.count)
      throw new NotFoundException('Agendamento não encontrado na sua agenda.');
    return { ok: true };
  }

  async clientes(barbeiroId: string, ownerId: string) {
    await feature(this.db, ownerId, 'clientes');
    return this.db.agendamento.findMany({
      where: { barbeiroId, status: { not: 'CANCELADO' } },
      distinct: ['telefoneCliente'],
      orderBy: [{ data: 'desc' }, { horario: 'desc' }],
      select: { nomeCliente: true, telefoneCliente: true, data: true },
    });
  }
}
