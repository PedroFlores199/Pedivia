import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Sesion } from './core/sesion';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    @if (sesion.iniciada()) {
      <header class="barra">
        <div class="barra-dentro">
          <a class="marca" routerLink="/pedidos"><span class="logo">TD</span> Tienda Demo</a>
          <nav>
            <a routerLink="/pedidos" routerLinkActive="activo">Pedidos</a>
            <a routerLink="/facturas" routerLinkActive="activo">Facturas</a>
          </nav>
          <div class="usuario">
            <span>{{ sesion.usuario() }}</span>
            <button class="secundario" (click)="sesion.cerrar()">Salir</button>
          </div>
        </div>
      </header>
      <main class="contenido">
        <router-outlet />
      </main>
    } @else {
      <router-outlet />
    }
  `,
})
export class App {
  protected readonly sesion = inject(Sesion);
}
