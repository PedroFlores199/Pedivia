package com.tienda.tiendaapi.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/** Cuando la web de Angular va dentro del jar, sus rutas se sirven con el mismo index.html. */
@Controller
public class WebController {

    @GetMapping({"/login", "/pedidos", "/facturas"})
    public String web() {
        return "forward:/index.html";
    }
}
