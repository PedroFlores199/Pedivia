package com.pedivia.dto;
import com.pedivia.domain.TipoIva;
import lombok.Data;
import java.math.BigDecimal;
@Data
public class LineaPedidoDTO {
    private Long id;
    private Long productoId;
    private Integer cantidad;
    private BigDecimal precioUnitario;
    private TipoIva tipoIva;
    private BigDecimal importeBase;
    private BigDecimal importeIva;
    private BigDecimal importeTotal;
}
