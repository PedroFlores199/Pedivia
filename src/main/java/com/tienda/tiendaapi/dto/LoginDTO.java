package com.tienda.tiendaapi.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class LoginDTO {
    @NotBlank
    private String usuario;
    @NotBlank
    private String clave;
}
