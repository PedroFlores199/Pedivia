# Tienda API

![CI](https://github.com/PedroFlores199/Tienda-API/actions/workflows/ci.yml/badge.svg)

API para gestionar clientes, productos, pedidos y facturas de una pequeña tienda online. Hecha con Spring Boot 3, Java 21, JPA y PostgreSQL.

![Mapa de la API en Swagger](docs/swagger.jpg)

- **Facturas sin números repetidos ni huecos:** cuando un pedido pasa a «entregado» se emite su factura (`2026-A-000001`, `2026-A-000002`…). Aunque lleguen muchos pedidos a la vez, cada uno espera su turno para coger número.
- **Probado con una base de datos de verdad:** las pruebas arrancan PostgreSQL con Testcontainers. Una de ellas emite 20 facturas a la vez y comprueba que salen numeradas del 1 al 20.
- **Integración continua:** GitHub Actions compila el proyecto y pasa las pruebas en cada cambio.
- **Además:** cada factura se genera en PDF y se envía por correo al cliente, y las de un mes se pueden descargar en CSV.

## Requisitos Previos
- Docker y Docker Compose
- Java 21

## Levantar el entorno
Para levantar la base de datos PostgreSQL y Mailpit (para atrapar los correos electrónicos simulados):
```bash
docker compose up -d
```

Para levantar la aplicación:
```bash
./mvnw spring-boot:run
```

## OpenAPI
La documentación de la API está disponible en:
[http://localhost:8080/docs](http://localhost:8080/docs)

## Decisiones Técnicas

1. **Numeración de facturas sin huecos ni saltos (Test de concurrencia)**
   Para evitar problemas de huecos o duplicados al generar facturas concurrentemente, se ha optado por implementar una tabla de secuencias personalizada (`secuencias_factura`). Al momento de emitir la factura, se busca la fila correspondiente al año actual y a la serie utilizando bloqueo pesimista en base de datos (`@Lock(LockModeType.PESSIMISTIC_WRITE)`). De este modo, garantizamos que las transacciones en paralelo esperen a obtener su número de manera segura y ordenada antes de hacer el `INSERT` final.

2. **Copia de los datos del cliente en la factura**
   Para garantizar la inmutabilidad legal de las facturas (si el cliente cambia su dirección en el futuro, la factura antigua no debe cambiar), la entidad `Factura` no guarda únicamente la relación `@ManyToOne` con `Cliente`, sino que guarda copias exactas del nombre, NIF, dirección e email en el instante de su emisión. De la misma manera ocurre con las `LineaFactura`, asegurando un snapshot en el momento `ENTREGADO`.

## Capturas
Correo de la factura recibido en Mailpit, con el PDF adjunto, después de pasar un pedido a «entregado»:

![Correo de la factura en Mailpit](docs/mailpit.png)

Factura en PDF que genera la API (la misma que va adjunta en el correo y que se descarga en `GET /api/facturas/{id}/pdf`). Los datos de la tienda que la emite son de ejemplo y se cambian en `application.properties` (`tienda.emisor.*`):

![Factura en PDF](docs/factura.png)
