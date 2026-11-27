import { ChangeDetectorRef, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { getGuestTokens } from '../../auth/guest-bookings';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { timeout } from 'rxjs';
import { getAuthRequestErrorMessage } from '../../auth/auth-request-error';

interface Agendamento {
  id: string;
  data: string;
  horario: string;
  status: string;
  barbearia: { nome: string; endereco: string };
  barbeiro: { nome: string };
  servico: { nome: string; preco: number; duracao: number };
}

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './meus-agendamentos.html',
  styleUrl: './meus-agendamentos.scss',
})
export class MeusAgendamentosComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);
  agendamentos: Agendamento[] = [];
  carregando = false;
  erro = '';
  visitante = false;
  consultou = false;
  telefone = '';
  private readonly view = inject(ChangeDetectorRef);
  ngOnInit() { this.carregar(); }
  carregar() {
    if (this.carregando) return;
    if (this.visitante && !/^\d{10,11}$/.test(this.telefone)) return;
    this.carregando = true;
    this.erro = '';
    const consulta = this.visitante
      ? this.http.post<Agendamento[]>('/api/agendamentos/consultar', { telefone: this.telefone, comprovantes: getGuestTokens() })
      : this.http.get<Agendamento[]>('/api/agendamentos/meus');
    consulta
      .pipe(timeout(30_000), takeUntilDestroyed(this.destroyRef)).subscribe({
        next: dados => { this.agendamentos = dados; this.consultou = true; this.carregando = false; this.view.markForCheck(); },
        error: err => {
          this.carregando = false;
          this.view.markForCheck();
          if (!this.visitante && err.status === 401) { this.visitante = true; return; }
          this.erro = err.status === 401 ? 'Sua sessão expirou. Entre novamente para consultar seus agendamentos.'
            : getAuthRequestErrorMessage(err, 'Não foi possível consultar seus agendamentos.', 'A consulta demorou demais. Tente novamente.');
        },
      });
  }
  mudarTelefone(valor: string) {
    this.telefone = valor.replace(/\D/g, '');
    this.consultou = false;
    this.agendamentos = [];
    this.erro = '';
  }
  formatarData(data: string) { return data.slice(0, 10).split('-').reverse().join('/'); }
  statusLabel(status: string) {
    return ({ PENDENTE: 'Pendente', CONFIRMADO: 'Confirmado', CANCELADO: 'Cancelado', CONCLUIDO: 'Concluído' } as Record<string, string>)[status] || status;
  }
}
