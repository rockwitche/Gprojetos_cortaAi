import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  Injectable,
  CanActivate,
  ExecutionContext,
  Param,
  Post,
  Put,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { IsIn, IsOptional, IsString, Length, Matches } from 'class-validator';
import type { Request, Response } from 'express';
import { AgendamentoService } from '../agendamento/agendamento.service';
import { EquipeService, duracaoSessao } from './equipe.service';

class LoginEquipe {
  @IsString() @Length(1, 100) usuario!: string;
  @IsString() @Length(1, 72) senha!: string;
  @IsOptional() @IsString() @Length(8, 72) novaSenha?: string;
}
class Dia {
  @Matches(/^\d{4}-\d{2}-\d{2}$/) data!: string;
}
class AlterarStatus {
  @IsIn(['CONFIRMADO', 'CANCELADO', 'CONCLUIDO']) status!:
    'CONFIRMADO' | 'CANCELADO' | 'CONCLUIDO';
}
type Pedido = Request & {
  profissional: Awaited<ReturnType<EquipeService['identificar']>>;
};

@Injectable()
export class EquipeGuard implements CanActivate {
  constructor(private equipe: EquipeService) {}
  async canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest<Pedido>();
    req.profissional = await this.equipe.identificar(req.cookies?.access_token);
    return true;
  }
}

@Controller('equipe')
export class EquipeController {
  constructor(private equipe: EquipeService, private agendaService: AgendamentoService) {}

  @Get('lembretes')
  @UseGuards(EquipeGuard)
  @Header('Cache-Control', 'no-store')
  lembretes(@Req() req: Pedido) {
    return this.agendaService.findLembretesPendentes(req.profissional.barbearia.ownerId, req.profissional.id);
  }

  @Put('lembretes/:id/enviado')
  @UseGuards(EquipeGuard)
  enviado(@Req() req: Pedido, @Param('id') id: string) {
    return this.agendaService.marcarLembreteEnviado(id, req.profissional.barbearia.ownerId, req.profissional.id);
  }

  @Post('login')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  async login(
    @Body() dto: LoginEquipe,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.equipe.login(
      dto.usuario,
      dto.senha,
      dto.novaSenha,
    );
    if (!result.token) return { trocarSenha: true };
    const secure = process.env.NODE_ENV === 'production';
    res.cookie('access_token', result.token, {
      httpOnly: true,
      secure,
      sameSite: secure ? 'none' : 'lax',
      path: '/',
      maxAge: duracaoSessao,
    });
    return { trocarSenha: false };
  }
  @Get('me')
  @UseGuards(EquipeGuard)
  @Header('Cache-Control', 'no-store')
  me(@Req() req: Pedido) {
    return {
      nome: req.profissional.nome,
      barbearia: req.profissional.barbearia.nome,
    };
  }

  @Get('agenda')
  @UseGuards(EquipeGuard)
  @Header('Cache-Control', 'no-store')
  agenda(@Req() req: Pedido, @Query() dia: Dia) {
    return this.equipe.agenda(req.profissional.id, dia.data);
  }

  @Put('agenda/:id')
  @UseGuards(EquipeGuard)
  atualizar(
    @Req() req: Pedido,
    @Param('id') id: string,
    @Body() dto: AlterarStatus,
  ) {
    return this.equipe.atualizar(req.profissional.id, id, dto.status);
  }
  @Get('clientes')
  @UseGuards(EquipeGuard)
  @Header('Cache-Control', 'no-store')
  clientes(@Req() req: Pedido) {
    return this.equipe.clientes(
      req.profissional.id,
      req.profissional.barbearia.ownerId,
    );
  }

  @Post('sair')
  @UseGuards(EquipeGuard)
  @HttpCode(204)
  async sair(@Req() req: Pedido, @Res({ passthrough: true }) res: Response) {
    await this.equipe.sair(req.cookies.access_token);
    res.clearCookie('access_token', { path: '/' });
  }
}
