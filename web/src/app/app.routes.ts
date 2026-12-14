import { Routes } from '@angular/router';
import { conSesion } from './core/guardia';
import { Facturas } from './paginas/facturas';
import { Login } from './paginas/login';
import { Pedidos } from './paginas/pedidos';

export const routes: Routes = [
  { path: 'login', component: Login, title: 'Iniciar sesión · Tienda Demo' },
  { path: 'pedidos', component: Pedidos, canActivate: [conSesion], title: 'Pedidos · Tienda Demo' },
  { path: 'facturas', component: Facturas, canActivate: [conSesion], title: 'Facturas · Tienda Demo' },
  { path: '', pathMatch: 'full', redirectTo: 'pedidos' },
  { path: '**', redirectTo: 'pedidos' },
];
