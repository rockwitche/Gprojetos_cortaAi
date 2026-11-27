import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../../auth/auth.service';

interface Perfil {
  nome: string;
  barbearia: string;
}
interface Cliente {
  nomeCliente: string;
  telefoneCliente: string;
  data: string;
}
type Status = 'CONFIRMADO' | 'CONCLUIDO' | 'CANCELADO';
interface Horario {
  id: string;
  horario: string;
  nomeCliente: string;
  telefoneCliente: string;
  servico: { nome: string };
  status: Status | 'PENDENTE';
}

@Component({
  selector: 'app-equipe',
  imports: [FormsModule, RouterLink],
  templateUrl: './equipe.html',
  styleUrl: './equipe.scss',
})
export class EquipeComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly base = '/api/equipe';
  perfil?: Perfil;
  usuario = '';
  senha = '';
  novaSenha = '';
  trocarSenha = false;
  senhaVisivel: 'senha' | 'novaSenha' | null = null;
  ocupado = false;
  erro = '';
  aba: 'agenda' | 'clientes' = 'agenda';
  dia = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Fortaleza' }).format(new Date());
  horarios: Horario[] = [];
  clientes: Cliente[] = [];
  readonly rotulosStatus: Record<Horario['status'], string> = {
    PENDENTE: 'Pendente',
    CONFIRMADO: 'Confirmado',
    CONCLUIDO: 'Concluído',
    CANCELADO: 'Cancelado',
  };

  async ngOnInit() {
    this.ocupado = true;
    try {
      await this.carregarPerfil();
    } catch (erro) {
      if (!(erro instanceof HttpErrorResponse && erro.status === 401)) this.mostrarErro(erro);
    } finally {
      this.ocupado = false;
    }
  }

  alternarSenha(campo: 'senha' | 'novaSenha') {
    this.senhaVisivel = this.senhaVisivel === campo ? null : campo;
  }

  async entrar() {
    if (this.ocupado) return;
    this.ocupado = true;
    this.erro = '';
    try {
      const resposta = await firstValueFrom(
        this.http.post<{ trocarSenha: boolean }>(this.base + '/login', {
          usuario: this.usuario,
          senha: this.senha,
          ...(this.trocarSenha ? { novaSenha: this.novaSenha } : {}),
        }),
      );
      this.trocarSenha = resposta.trocarSenha;
      this.senhaVisivel = null;
      if (!this.trocarSenha) {
        this.auth.iniciarSessaoEquipe();
        this.senha = this.novaSenha = '';
        await this.carregarPerfil();
      }
    } catch (erro) {
      this.mostrarErro(erro);
    } finally {
      this.ocupado = false;
    }
  }

  private async carregarPerfil() {
    this.perfil = await firstValueFrom(this.http.get<Perfil>(this.base + '/me'));
    await this.abrir('agenda');
  }

  selecionarDia(dia: string) {
    this.dia = dia;
    return this.abrir('agenda');
  }

  deslocarDia(campo: HTMLInputElement, passo: number) {
    campo.stepUp(passo);
    return this.selecionarDia(campo.value);
  }

  async abrir(aba: 'agenda' | 'clientes') {
    this.aba = aba;
    this.ocupado = true;
    this.erro = '';
    this.horarios = [];
    this.clientes = [];
    try {
      if (aba === 'agenda' && this.dia) {
        this.horarios = await firstValueFrom(
          this.http.get<Horario[]>(this.base + '/agenda', { params: { data: this.dia } }),
        );
      } else if (aba === 'clientes') {
        this.clientes = await firstValueFrom(this.http.get<Cliente[]>(this.base + '/clientes'));
      }
    } catch (erro) {
      this.mostrarErro(erro);
    } finally {
      this.ocupado = false;
    }
  }

  async alterar(horario: Horario, status: Status) {
    if (this.ocupado || (status === 'CANCELADO' && !confirm('Cancelar este atendimento?'))) return;
    this.ocupado = true;
    this.erro = '';
    try {
      await firstValueFrom(this.http.put(this.base + '/agenda/' + horario.id, { status }));
      horario.status = status;
    } catch (erro) {
      this.mostrarErro(erro);
    } finally {
      this.ocupado = false;
    }
  }

  async sair() {
    this.ocupado = true;
    try {
      await firstValueFrom(this.http.post(this.base + '/sair', {}));
      this.limpar();
      this.erro = '';
    } catch (erro) {
      this.mostrarErro(erro);
    } finally {
      this.ocupado = false;
    }
  }

  private limpar() {
    this.perfil = undefined;
    this.horarios = [];
    this.clientes = [];
    this.senha = this.novaSenha = '';
    this.trocarSenha = false;
    this.senhaVisivel = null;
  }

  private mostrarErro(erro: unknown) {
    if (erro instanceof HttpErrorResponse && erro.status === 401 && this.perfil) {
      this.limpar();
      this.erro = 'Sua sessão terminou. Entre novamente.';
      return;
    }
    this.erro =
      erro instanceof HttpErrorResponse && typeof erro.error?.message === 'string'
        ? erro.error.message
        : 'Não foi possível concluir. Tente novamente.';
  }
}
