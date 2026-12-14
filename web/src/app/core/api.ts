import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';
import { Cliente, EstadoPedido, Factura, Pagina, Pedido } from './modelos';

@Injectable({ providedIn: 'root' })
export class Api {
  private readonly http = inject(HttpClient);
  private readonly url = environment.apiUrl;

  pedidos(pagina: number, estado: EstadoPedido | '' = ''): Observable<Pagina<Pedido>> {
    let params = new HttpParams().set('page', pagina).set('size', 10).set('sort', 'id,desc');
    if (estado) params = params.set('estado', estado);
    return this.http.get<Pagina<Pedido>>(`${this.url}/pedidos`, { params });
  }

  cambiarEstado(id: number, nuevoEstado: EstadoPedido): Observable<Pedido> {
    return this.http.put<Pedido>(`${this.url}/pedidos/${id}/estado`, { nuevoEstado });
  }

  clientes(): Observable<Map<number, Cliente>> {
    return this.http
      .get<Cliente[]>(`${this.url}/clientes`)
      .pipe(map((lista) => new Map(lista.map((c) => [c.id, c]))));
  }

  facturas(pagina: number, clienteNombre = ''): Observable<Pagina<Factura>> {
    let params = new HttpParams().set('page', pagina).set('size', 10).set('sort', 'id,desc');
    if (clienteNombre.trim()) params = params.set('clienteNombre', clienteNombre.trim());
    return this.http.get<Pagina<Factura>>(`${this.url}/facturas`, { params });
  }

  pdfFactura(id: number): Observable<Blob> {
    return this.http.get(`${this.url}/facturas/${id}/pdf`, { responseType: 'blob' });
  }
}
