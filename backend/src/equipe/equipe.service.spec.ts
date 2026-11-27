import { NotFoundException, UnauthorizedException } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { vi } from 'vitest';
import type { PrismaService } from '../prisma/prisma.service';
import { EquipeService } from './equipe.service';

describe('Isolamento da equipe', () => {
  const db = {
    acessoEquipe: { findFirst: vi.fn() },
    agendamento: { findMany: vi.fn(), updateMany: vi.fn() },
    user: { findUnique: vi.fn() },
  };
  const equipe = new EquipeService(db as unknown as PrismaService);
  beforeEach(() => vi.resetAllMocks());

  it('só aceita uma sessão ativa vinculada a um barbeiro ativo com senha pessoal', async () => {
    const token = 'a'.repeat(64);
    db.acessoEquipe.findFirst.mockResolvedValue(null);
    await expect(equipe.identificar(token)).rejects.toThrow(
      UnauthorizedException,
    );
    expect(db.acessoEquipe.findFirst.mock.calls[0][0].where).toEqual({
      sessaoHash: createHash('sha256').update(token).digest('hex'),
      sessaoExpira: { gt: expect.any(Date) },
      provisoria: false,
      barbeiro: { ativo: true },
    });
  });

  it('restringe a consulta de agenda e de clientes ao profissional da sessão', async () => {
    db.user.findUnique.mockResolvedValue({ plano: 'PROFISSIONAL' });
    await equipe.agenda('barbeiro-a', '2030-01-10');
    await equipe.clientes('barbeiro-a', 'dono');
    expect(
      db.agendamento.findMany.mock.calls.map(([q]) => q.where.barbeiroId),
    ).toEqual(['barbeiro-a', 'barbeiro-a']);
    expect(db.agendamento.findMany.mock.calls[0][0].where.data).toBe(
      '2030-01-10',
    );
  });

  it('rejeita a alteração quando o id do atendimento não pertence ao barbeiro', async () => {
    db.agendamento.updateMany.mockResolvedValue({ count: 0 });
    await expect(
      equipe.atualizar('barbeiro-a', 'atendimento-b', 'CANCELADO'),
    ).rejects.toThrow(NotFoundException);
    expect(db.agendamento.updateMany).toHaveBeenCalledWith({
      where: { id: 'atendimento-b', barbeiroId: 'barbeiro-a' },
      data: { status: 'CANCELADO' },
    });
  });
});
