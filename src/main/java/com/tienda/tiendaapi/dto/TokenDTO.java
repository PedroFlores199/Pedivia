package com.tienda.tiendaapi.dto;

import java.time.Instant;

public record TokenDTO(String token, Instant caduca) {
}
