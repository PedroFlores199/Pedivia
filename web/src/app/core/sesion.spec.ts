import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { tokenInterceptor } from './interceptor';
import { Sesion } from './sesion';

describe('Sesion', () => {
  let sesion: Sesion;
  let http: HttpClient;
  let api: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'login', children: [] }]),
        provideHttpClient(withInterceptors([tokenInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    sesion = TestBed.inject(Sesion);
    http = TestBed.inject(HttpClient);
    api = TestBed.inject(HttpTestingController);
  });

  afterEach(() => api.verify());

  function iniciar(caduca = new Date(Date.now() + 60_000).toISOString()) {
    sesion.iniciar('demo', 'demo1234').subscribe();
    const req = api.expectOne((r) => r.url.endsWith('/auth/login'));
    expect(req.request.body).toEqual({ usuario: 'demo', clave: 'demo1234' });
    req.flush({ token: 'abc', caduca });
  }

  it('guarda el token y el usuario al iniciar sesión', () => {
    iniciar();
    expect(sesion.iniciada()).toBe(true);
    expect(sesion.usuario()).toBe('demo');
    expect(sesion.token()).toBe('abc');
  });

  it('envía el token en las llamadas a la API', () => {
    iniciar();
    http.get('/api/pedidos').subscribe();
    const req = api.expectOne('/api/pedidos');
    expect(req.request.headers.get('Authorization')).toBe('Bearer abc');
    req.flush({});
  });

  it('cierra la sesión si la API responde 401', () => {
    iniciar();
    http.get('/api/pedidos').subscribe({ error: () => undefined });
    api.expectOne('/api/pedidos').flush(null, { status: 401, statusText: 'Unauthorized' });
    expect(sesion.iniciada()).toBe(false);
  });

  it('no usa un token caducado', () => {
    iniciar(new Date(Date.now() - 1000).toISOString());
    expect(sesion.token()).toBeNull();
    expect(sesion.iniciada()).toBe(false);
  });
});
