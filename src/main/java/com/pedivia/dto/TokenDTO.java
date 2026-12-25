package com.pedivia.dto;

import java.time.Instant;

public record TokenDTO(String token, Instant caduca) {
}
