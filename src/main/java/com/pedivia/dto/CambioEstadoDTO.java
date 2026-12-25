package com.pedivia.dto;
import com.pedivia.domain.EstadoPedido;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
@Data
public class CambioEstadoDTO {
    @NotNull
    private EstadoPedido nuevoEstado;
}
