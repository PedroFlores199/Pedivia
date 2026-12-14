export type EstadoPedido = 'CREADO' | 'PAGADO' | 'ENVIADO' | 'ENTREGADO' | 'CANCELADO';

export interface Pagina<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface Cliente {
  id: number;
  nombre: string;
  email: string;
  direccion: string;
  nif: string;
}

export interface LineaPedido {
  id: number;
  productoId: number;
  cantidad: number;
  precioUnitario: number;
  importeTotal: number;
}

export interface Pedido {
  id: number;
  clienteId: number;
  estado: EstadoPedido;
  fechaCreacion: string;
  lineas: LineaPedido[];
  totalBase: number;
  totalIva: number;
  total: number;
}

export interface Factura {
  id: number;
  numeroFactura: string;
  pedidoId: number;
  fechaEmision: string;
  nombreCliente: string;
  nifCliente: string;
  totalBase: number;
  totalIva: number;
  total: number;
}

export interface Token {
  token: string;
  caduca: string;
}
