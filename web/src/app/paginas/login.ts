import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Sesion } from '../core/sesion';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  template: `
    <main class="login">
      <form class="tarjeta" (ngSubmit)="entrar()" #f="ngForm">
        <div class="marca"><span class="logo">TD</span> Tienda Demo</div>
        <h1>Iniciar sesión</h1>
        <p class="sub">Pedidos y facturas de la tienda.</p>

        <label for="usuario">Usuario</label>
        <input id="usuario" name="usuario" [(ngModel)]="usuario" required autocomplete="username" />

        <label for="clave">Contraseña</label>
        <input id="clave" name="clave" type="password" [(ngModel)]="clave" required autocomplete="current-password" />

        @if (error()) {
          <p class="error" role="alert">{{ error() }}</p>
        }

        <button type="submit" class="primario" [disabled]="cargando() || f.invalid">
          {{ cargando() ? 'Entrando…' : 'Entrar' }}
        </button>

        <p class="pista">Usuario de prueba: <b>demo</b> · contraseña: <b>demo1234</b></p>
      </form>
    </main>
  `,
  styles: `
    .login { min-height: 100vh; display: grid; place-items: center; padding: 24px; }
    .tarjeta { width: 100%; max-width: 380px; background: #fff; border: 1px solid var(--linea);
      border-radius: 12px; padding: 32px; display: flex; flex-direction: column; gap: 6px; }
    .marca { display: flex; align-items: center; gap: 10px; font-weight: 600; margin-bottom: 18px; }
    h1 { margin: 0; font-size: 24px; }
    .sub { margin: 0 0 18px; color: var(--gris); }
    label { font-size: 13px; font-weight: 600; margin-top: 8px; }
    input { padding: 10px 12px; border: 1px solid var(--linea); border-radius: 8px; font: inherit; }
    input:focus { outline: 2px solid var(--acento); outline-offset: -1px; }
    .primario { margin-top: 18px; padding: 11px; }
    .error { color: var(--rojo); margin: 10px 0 0; font-size: 14px; }
    .pista { margin: 18px 0 0; font-size: 13px; color: var(--gris); text-align: center; }
  `,
})
export class Login {
  private readonly sesion = inject(Sesion);
  private readonly router = inject(Router);

  usuario = '';
  clave = '';
  readonly cargando = signal(false);
  readonly error = signal('');

  entrar(): void {
    this.cargando.set(true);
    this.error.set('');
    this.sesion.iniciar(this.usuario, this.clave).subscribe({
      next: () => this.router.navigateByUrl('/pedidos'),
      error: (e: HttpErrorResponse) => {
        this.cargando.set(false);
        this.error.set(e.status === 401 ? 'Usuario o contraseña incorrectos.' : 'No se ha podido conectar con la API.');
      },
    });
  }
}
