import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { Token } from './modelos';

const CLAVE = 'tienda.sesion';

interface DatosSesion {
  usuario: string;
  token: string;
  caduca: string;
}

@Injectable({ providedIn: 'root' })
export class Sesion {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly datos = signal<DatosSesion | null>(leerGuardada());

  readonly usuario = computed(() => this.datos()?.usuario ?? null);
  readonly iniciada = computed(() => this.datos() !== null);

  token(): string | null {
    const d = this.datos();
    if (!d) return null;
    if (new Date(d.caduca).getTime() <= Date.now()) {
      this.cerrar();
      return null;
    }
    return d.token;
  }

  iniciar(usuario: string, clave: string): Observable<Token> {
    return this.http.post<Token>(`${environment.apiUrl}/auth/login`, { usuario, clave }).pipe(
      tap((t) => {
        const d: DatosSesion = { usuario, token: t.token, caduca: t.caduca };
        localStorage.setItem(CLAVE, JSON.stringify(d));
        this.datos.set(d);
      }),
    );
  }

  cerrar(): void {
    localStorage.removeItem(CLAVE);
    this.datos.set(null);
    this.router.navigateByUrl('/login');
  }
}

function leerGuardada(): DatosSesion | null {
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE) ?? 'null') as DatosSesion | null;
    return d && new Date(d.caduca).getTime() > Date.now() ? d : null;
  } catch {
    return null;
  }
}
