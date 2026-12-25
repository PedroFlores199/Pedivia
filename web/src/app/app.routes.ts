import { Routes } from '@angular/router';
import { conSesion } from './core/guardia';
import { Facturas } from './paginas/facturas';
import { Login } from './paginas/login';
import { Pedidos } from './paginas/pedidos';

export const routes: Routes = [
  { path: 'login', component: Login, title: 'Iniciar sesión · Pedivia' },
  { path: 'pedidos', component: Pedidos, canActivate: [conSesion], title: 'Pedidos · Pedivia' },
  { path: 'facturas', component: Facturas, canActivate: [conSesion], title: 'Facturas · Pedivia' },
  { path: '', pathMatch: 'full', redirectTo: 'pedidos' },
  { path: '**', redirectTo: 'pedidos' },
];
