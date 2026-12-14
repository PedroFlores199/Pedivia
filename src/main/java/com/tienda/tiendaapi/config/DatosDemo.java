package com.tienda.tiendaapi.config;

import com.tienda.tiendaapi.domain.EstadoPedido;
import com.tienda.tiendaapi.domain.TipoIva;
import com.tienda.tiendaapi.dto.ClienteDTO;
import com.tienda.tiendaapi.dto.CreateLineaPedidoDTO;
import com.tienda.tiendaapi.dto.CreatePedidoDTO;
import com.tienda.tiendaapi.dto.ProductoDTO;
import com.tienda.tiendaapi.repository.ClienteRepository;
import com.tienda.tiendaapi.service.ClienteService;
import com.tienda.tiendaapi.service.PedidoService;
import com.tienda.tiendaapi.service.ProductoService;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

/** Rellena la demo publicada con clientes, productos y pedidos de ejemplo si la base de datos está vacía. */
@Component
@ConditionalOnProperty(name = "tienda.demo.datos", havingValue = "true")
public class DatosDemo implements ApplicationRunner {

    private final ClienteRepository clientes;
    private final ClienteService clienteService;
    private final ProductoService productoService;
    private final PedidoService pedidoService;

    public DatosDemo(ClienteRepository clientes, ClienteService clienteService,
                     ProductoService productoService, PedidoService pedidoService) {
        this.clientes = clientes;
        this.clienteService = clienteService;
        this.productoService = productoService;
        this.pedidoService = pedidoService;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (clientes.count() > 0) {
            return;
        }
        Long lucia = cliente("Lucía Martín Ruiz", "lucia.martin@ejemplo.es", "Calle Larios 12, 29005 Málaga", "12345678Z");
        Long javier = cliente("Javier Gómez Torres", "javier.gomez@ejemplo.es", "Av. de la Constitución 4, 41001 Sevilla", "87654321X");
        Long marta = cliente("Marta Rodríguez Sanz", "marta.rodriguez@ejemplo.es", "Calle Mayor 30, 28013 Madrid", "11223344B");
        Long carlos = cliente("Carlos Navarro Gil", "carlos.navarro@ejemplo.es", "Paseo de Gracia 55, 08007 Barcelona", "55667788C");

        Long auriculares = producto("Auriculares inalámbricos", "59.90", TipoIva.GENERAL);
        Long libro = producto("Libro: Java a fondo", "34.50", TipoIva.SUPERREDUCIDO);
        Long teclado = producto("Teclado mecánico", "89.00", TipoIva.GENERAL);
        Long cafetera = producto("Cafetera de goteo", "45.50", TipoIva.GENERAL);
        Long aceite = producto("Aceite de oliva virgen extra 1 L", "9.80", TipoIva.SUPERREDUCIDO);
        Long revista = producto("Revista de fotografía", "6.50", TipoIva.SUPERREDUCIDO);

        pedido(lucia, List.of(linea(auriculares, 1), linea(libro, 2)), EstadoPedido.PAGADO, EstadoPedido.ENVIADO, EstadoPedido.ENTREGADO);
        pedido(javier, List.of(linea(teclado, 1), linea(aceite, 3)), EstadoPedido.PAGADO, EstadoPedido.ENVIADO, EstadoPedido.ENTREGADO);
        pedido(marta, List.of(linea(cafetera, 1)), EstadoPedido.PAGADO, EstadoPedido.ENVIADO, EstadoPedido.ENTREGADO);
        pedido(carlos, List.of(linea(auriculares, 2)), EstadoPedido.PAGADO, EstadoPedido.ENVIADO);
        pedido(javier, List.of(linea(revista, 4), linea(libro, 1)), EstadoPedido.PAGADO);
        pedido(marta, List.of(linea(aceite, 6)), EstadoPedido.CANCELADO);
        pedido(carlos, List.of(linea(teclado, 1)));
        pedido(lucia, List.of(linea(revista, 1), linea(aceite, 2)));
    }

    private Long cliente(String nombre, String email, String direccion, String nif) {
        ClienteDTO c = new ClienteDTO();
        c.setNombre(nombre);
        c.setEmail(email);
        c.setDireccion(direccion);
        c.setNif(nif);
        return clienteService.create(c).getId();
    }

    private Long producto(String nombre, String precio, TipoIva iva) {
        ProductoDTO p = new ProductoDTO();
        p.setNombre(nombre);
        p.setPrecio(new BigDecimal(precio));
        p.setTipoIva(iva);
        p.setStock(500);
        return productoService.create(p).getId();
    }

    private CreateLineaPedidoDTO linea(Long productoId, int cantidad) {
        CreateLineaPedidoDTO l = new CreateLineaPedidoDTO();
        l.setProductoId(productoId);
        l.setCantidad(cantidad);
        return l;
    }

    private void pedido(Long clienteId, List<CreateLineaPedidoDTO> lineas, EstadoPedido... estados) {
        CreatePedidoDTO p = new CreatePedidoDTO();
        p.setClienteId(clienteId);
        p.setLineas(lineas);
        Long id = pedidoService.crearPedido(p).getId();
        for (EstadoPedido e : estados) {
            pedidoService.cambiarEstado(id, e);
        }
    }
}
