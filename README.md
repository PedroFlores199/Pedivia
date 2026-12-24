# Tienda API

![CI](https://github.com/PedroFlores199/Tienda-API/actions/workflows/ci.yml/badge.svg)

API para gestionar clientes, productos, pedidos y facturas de una pequeña tienda online, con una web en Angular para usarla. Hecha con Spring Boot 3, Java 21, JPA, PostgreSQL y Angular.

![Web en Angular: marcar un pedido como entregado, ver su factura y abrir el PDF](docs/demo.gif)

**[Probar la demo en internet](https://tienda-api-x6y5.onrender.com)** · usuario `demo`, contraseña `demo1234` · [documentación de la API](https://tienda-api-x6y5.onrender.com/docs). Está en el plan gratis de Render, con la base de datos en Neon: si nadie la ha usado en un rato, tarda uno o dos minutos en despertar. En la demo los correos no se envían; las facturas sí se generan y se descargan en PDF.

- **Facturas sin números repetidos ni huecos:** cuando un pedido pasa a «entregado» se emite su factura (`2026-A-000001`, `2026-A-000002`…). Aunque lleguen muchos pedidos a la vez, cada uno espera su turno para coger número.
- **Probado con una base de datos de verdad:** las pruebas arrancan PostgreSQL con Testcontainers. Una de ellas emite 20 facturas a la vez y comprueba que salen numeradas del 1 al 20.
- **Inicio de sesión con Spring Security y JWT:** sin token la API responde 401; la web en Angular inicia sesión, guarda el token y lo envía en cada llamada.
- **Integración continua:** GitHub Actions compila la API y la web y pasa las pruebas de las dos en cada cambio.
- **Además:** cada factura se genera en PDF y se envía por correo al cliente, y las de un mes se pueden descargar en CSV.

## Probarlo

Hace falta Docker. Con un solo comando se arrancan la base de datos, el correo de prueba (Mailpit) y la API con la web dentro:

```bash
docker compose up --build
```

- Web: [http://localhost:8080](http://localhost:8080) · usuario `demo`, contraseña `demo1234`
- Documentación de la API (Swagger): [http://localhost:8080/docs](http://localhost:8080/docs). Primero `POST /api/auth/login`, y el token se pega en «Authorize».
- Correos enviados (Mailpit): [http://localhost:8025](http://localhost:8025)

### Para desarrollar

Con Java 21 y Node 22:

```bash
docker compose up -d postgres mailpit   # base de datos y correo
./mvnw spring-boot:run                   # API en el puerto 8080
cd web && npm install && npm start       # web en http://localhost:4200
```

Pruebas: `./mvnw test` (API, necesita Docker para Testcontainers) y `cd web && npx ng test --watch=false` (web).

### Configuración

| Variable | Para qué | Valor por defecto |
| --- | --- | --- |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Conexión con PostgreSQL | la de `compose.yaml` |
| `DB_SSLMODE` | Cifrado de esa conexión (`require` para obligar a que vaya cifrada) | `prefer` |
| `JWT_SECRETO` | Clave con la que se firman los tokens (mínimo 32 caracteres) | una de desarrollo; **cambiarla en producción** |
| `DEMO_USUARIO` / `DEMO_CLAVE` | Usuario que se crea al arrancar si no existe | `demo` / `demo1234` |
| `CORS_ORIGENES` | Webs que pueden llamar a la API desde otro dominio | `http://localhost:4200` |

## Decisiones Técnicas

1. **Numeración de facturas sin huecos ni saltos (Test de concurrencia)**
   Para evitar problemas de huecos o duplicados al generar facturas concurrentemente, se ha optado por implementar una tabla de secuencias personalizada (`secuencias_factura`). Al momento de emitir la factura, se busca la fila correspondiente al año actual y a la serie utilizando bloqueo pesimista en base de datos (`@Lock(LockModeType.PESSIMISTIC_WRITE)`). De este modo, garantizamos que las transacciones en paralelo esperen a obtener su número de manera segura y ordenada antes de hacer el `INSERT` final.

2. **Copia de los datos del cliente en la factura**
   Para garantizar la inmutabilidad legal de las facturas (si el cliente cambia su dirección en el futuro, la factura antigua no debe cambiar), la entidad `Factura` no guarda únicamente la relación `@ManyToOne` con `Cliente`, sino que guarda copias exactas del nombre, NIF, dirección e email en el instante de su emisión. De la misma manera ocurre con las `LineaFactura`, asegurando un snapshot en el momento `ENTREGADO`.

3. **Inicio de sesión con JWT y sin sesiones en el servidor**
   `POST /api/auth/login` comprueba el usuario (contraseña guardada con BCrypt en la tabla `usuarios`) y devuelve un token firmado que caduca a las 2 horas. Spring Security lo valida en cada llamada a `/api/**` con el soporte de *resource server* de Spring, sin librerías JWT aparte. La web de Angular lo añade con un *interceptor* y, si la API responde 401, cierra la sesión y vuelve a la pantalla de entrada.

## Capturas

Pedidos en la web en Angular:

![Pantalla de pedidos](docs/web-pedidos.png)

Facturas en la web, con descarga del PDF:

![Pantalla de facturas](docs/web-facturas.png)

Mapa de la API en Swagger:

![Mapa de la API en Swagger](docs/swagger.jpg)

Correo de la factura recibido en Mailpit, con el PDF adjunto, después de pasar un pedido a «entregado»:

![Correo de la factura en Mailpit](docs/mailpit.png)

Factura en PDF que genera la API (la misma que va adjunta en el correo y que se descarga en `GET /api/facturas/{id}/pdf`). Los datos de la tienda que la emite son de ejemplo y se cambian en `application.properties` (`tienda.emisor.*`):

![Factura en PDF](docs/factura.png)
