# Web de Tienda API (Angular)

Pantallas para iniciar sesión, ver y avanzar pedidos y consultar facturas (con descarga del PDF). Usa la API de la carpeta de arriba.

```bash
npm install
npm start                    # http://localhost:4200 (la API tiene que estar en el puerto 8080)
npx ng test --watch=false    # pruebas
npx ng build                 # versión para publicar (la empaqueta el Dockerfile de la API)
```

- `src/app/core/sesion.ts`: inicio y cierre de sesión; guarda el token y su caducidad.
- `src/app/core/interceptor.ts`: añade el token a cada llamada y cierra la sesión si la API responde 401.
- `src/app/core/guardia.ts`: no deja entrar en pedidos ni facturas sin sesión.
- `src/app/paginas/`: pantallas de inicio de sesión, pedidos y facturas.
