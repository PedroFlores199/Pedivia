import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Api } from '../core/api';
import { Factura, Pagina } from '../core/modelos';

@Component({
  selector: 'app-facturas',
  imports: [CurrencyPipe, DatePipe, FormsModule],
  template: `
    <header class="cabecera">
      <div>
        <h1>Facturas</h1>
        <p class="sub">Numeradas por año y serie, sin huecos ni repetidos.</p>
      </div>
      <form class="filtro" (ngSubmit)="cargar(0)">
        <label>
          Cliente
          <input name="cliente" [(ngModel)]="cliente" placeholder="Buscar por nombre" />
        </label>
        <button type="submit" class="secundario">Buscar</button>
      </form>
    </header>

    <div class="tabla-caja">
      <table>
        <thead>
          <tr>
            <th>Número</th><th>Fecha</th><th>Cliente</th><th>Pedido</th>
            <th class="num">Base</th><th class="num">IVA</th><th class="num">Total</th><th class="acciones"></th>
          </tr>
        </thead>
        <tbody>
          @for (f of pagina()?.content; track f.id) {
            <tr>
              <td class="fuerte">{{ f.numeroFactura }}</td>
              <td>{{ f.fechaEmision | date: 'd MMM y' }}</td>
              <td>{{ f.nombreCliente }}</td>
              <td>nº {{ f.pedidoId }}</td>
              <td class="num">{{ f.totalBase | currency: 'EUR' }}</td>
              <td class="num">{{ f.totalIva | currency: 'EUR' }}</td>
              <td class="num fuerte">{{ f.total | currency: 'EUR' }}</td>
              <td class="acciones">
                <button class="secundario" (click)="descargar(f)" [disabled]="descargando() === f.id">PDF</button>
              </td>
            </tr>
          } @empty {
            <tr><td colspan="8" class="vacio">{{ cargando() ? 'Cargando…' : 'No hay facturas.' }}</td></tr>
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
export class Facturas implements OnInit {
  private readonly api = inject(Api);

  cliente = '';
  readonly pagina = signal<Pagina<Factura> | null>(null);
  readonly cargando = signal(true);
  readonly descargando = signal<number | null>(null);

  ngOnInit(): void {
    this.cargar(0);
  }

  cargar(numero: number): void {
    this.cargando.set(true);
    this.api.facturas(numero, this.cliente).subscribe({
      next: (p) => {
        this.pagina.set(p);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  descargar(f: Factura): void {
    this.descargando.set(f.id);
    this.api.pdfFactura(f.id).subscribe({
      next: (pdf) => {
        const enlace = document.createElement('a');
        enlace.href = URL.createObjectURL(pdf);
        enlace.download = `Factura_${f.numeroFactura}.pdf`;
        enlace.click();
        URL.revokeObjectURL(enlace.href);
        this.descargando.set(null);
      },
      error: () => this.descargando.set(null),
    });
  }
}
