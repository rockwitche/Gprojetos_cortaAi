import { afterNextRender, Component, ElementRef, input, output, signal, viewChild } from '@angular/core';

export interface AcessoCriado {
  nome: string;
  usuario: string;
  senha: string;
}

@Component({
  selector: 'app-entrega-acessos',
  templateUrl: './entrega-acessos.html',
  styleUrl: './entrega-acessos.scss',
})
export class EntregaAcessosComponent {
  readonly acessos = input.required<readonly AcessoCriado[]>();
  readonly barbearia = input.required<string>();
  readonly concluir = output<void>();
  readonly senhaVisivel = signal('');
  readonly copiado = signal('');
  readonly falhaNaCopia = signal('');
  private readonly titulo = viewChild.required<ElementRef<HTMLElement>>('titulo');

  constructor() {
    afterNextRender(() => this.titulo().nativeElement.focus());
  }

  alternarSenha(usuario: string) {
    this.senhaVisivel.update(atual => atual === usuario ? '' : usuario);
  }

  async copiar(acesso: AcessoCriado) {
    this.falhaNaCopia.set('');
    this.copiado.set('');
    try {
      await navigator.clipboard.writeText(
        `Usuário: ${acesso.usuario}\nSenha provisória: ${acesso.senha}`,
      );
      this.copiado.set(acesso.usuario);
    } catch {
      this.falhaNaCopia.set(acesso.usuario);
    }
  }
}
