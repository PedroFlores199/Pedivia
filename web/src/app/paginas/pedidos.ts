import { CurrencyPipe, DatePipe, TitleCasePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Api } from '../core/api';
import { Cliente, EstadoPedido, Pagina, Pedido } from '../core/modelos';

const SIGUIENTE: Partial<Record<EstadoPedido, { estado: EstadoPedido; texto: string }>> = {
  CREADO: { estado: 'PAGADO', texto: 'Marcar pagado' },
  PAGADO: { estado: 'ENVIADO', texto: 'Marcar enviado' },
  ENVIADO: { estado: 'ENTREGADO', texto: 'Marcar entregado' },
};

@Component({
  selector: 'app-pedidos',
  imports: [CurrencyPipe, DatePipe, TitleCasePipe, FormsModule],
  template: `
    <header class="cabecera">
      <div>
        <h1>Pedidos</h1>
        <p class="sub">Al marcar un pedido como entregado se emite su factura y se envía por correo.</p>
      </div>
      <label class="filtro">
        Estado
        <select [(ngModel)]="estado" (ngModelChange)="cargar(0)">
          <option value="">Todos</option>
          @for (e of estados; track e) {
            <option [value]="e">{{ e | titlecase }}</option>
          }
        </select>
      </label>
    </header>

    @if (aviso()) {
      <p class="aviso" [class.mal]="avisoMalo()" role="status">{{ aviso() }}</p>
    }

    <div class="tabla-caja">
      <table>
        <thead>
          <tr>
            <th>Nº</th><th>Cliente</th><th>Fecha</th><th>Estado</th>
            <th class="num">Total</th><th class="acciones"></th>
          </tr>
        </thead>
        <tbody>
          @for (p of pagina()?.content; track p.id) {
            <tr>
              <td>{{ p.id }}</td>
              <td>{{ clientes().get(p.clienteId)?.nombre ?? 'Cliente ' + p.clienteId }}</td>
              <td>{{ p.fechaCreacion | date: 'd MMM y, HH:mm' }}</td>
              <td><span class="chip" [attr.data-estado]="p.estado">{{ p.estado | titlecase }}</span></td>
              <td class="num">{{ p.total | currency: 'EUR' }}</td>
              <td class="acciones">
                @if (siguiente(p); as s) {
                  <button (click)="avanzar(p, s.estado)" [disabled]="ocupado() === p.id">{{ s.texto }}</button>
                }
                @if (p.estado === 'CREADO' || p.estado === 'PAGADO') {
                  <button class="secundario" (click)="avanzar(p, 'CANCELADO')" [disabled]="ocupado() === p.id">Cancelar</button>
                }
              </td>
            </tr>
          } @empty {
            <tr><td colspan="6" class="vacio">{{ cargando() ? 'Cargando…' : 'No hay pedidos.' }}</td></tr>
          }
        </tbody>
      </table>
    </div>

    @if (pagina(); as pg) {
      @if (pg.totalPages > 1) {
        <nav class="paginas">
          <button class="secundario" (click)="cargar(pg.number - 1)" [disabled]="pg.number === 0">Anterior</button>
          <span>Página {{ pg.number + 1 }} de {{ pg.totalPages }}</span>
          <button class="secundario" (click)="cargar(pg.number + 1)" [disabled]="pg.number + 1 >= pg.totalPages">Siguiente</button>
        </nav>
      }
    }
  `,
})
export class Pedidos implements OnInit {
  private readonly api = inject(Api);

  readonly estados: EstadoPedido[] = ['CREADO', 'PAGADO', 'ENVIADO', 'ENTREGADO', 'CANCELADO'];
  estado: EstadoPedido | '' = '';
  readonly pagina = signal<Pagina<Pedido> | null>(null);
  readonly clientes = signal(new Map<number, Cliente>());
  readonly cargando = signal(true);
  readonly ocupado = signal<number | null>(null);
  readonly aviso = signal('');
  readonly avisoMalo = signal(false);

  ngOnInit(): void {
    this.api.clientes().subscribe((c) => this.clientes.set(c));
    this.cargar(0);
  }

  cargar(numero: number): void {
    this.cargando.set(true);
    this.api.pedidos(numero, this.estado).subscribe({
      next: (p) => {
        this.pagina.set(p);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  siguiente(p: Pedido) {
    return SIGUIENTE[p.estado] ?? null;
  }

  avanzar(p: Pedido, nuevo: EstadoPedido): void {
    this.ocupado.set(p.id);
    this.api.cambiarEstado(p.id, nuevo).subscribe({
      next: () => {
        this.ocupado.set(null);
        this.mostrar(
          nuevo === 'ENTREGADO'
            ? `Pedido ${p.id} entregado: factura emitida y enviada por correo.`
            : `Pedido ${p.id}: ${nuevo.toLowerCase()}.`,
          false,
        );
        this.cargar(this.pagina()?.number ?? 0);
      },
      error: (e: HttpErrorResponse) => {
        this.ocupado.set(null);
        this.mostrar(e.error?.message ?? 'No se ha podido cambiar el estado.', true);
      },
    });
  }

  private mostrar(texto: string, malo: boolean): void {
    this.aviso.set(texto);
    this.avisoMalo.set(malo);
  }
}
