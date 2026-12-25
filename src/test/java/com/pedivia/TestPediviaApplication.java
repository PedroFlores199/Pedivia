package com.pedivia;

import org.springframework.boot.SpringApplication;

public class TestPediviaApplication {

    public static void main(String[] args) {
        SpringApplication.from(PediviaApplication::main).with(TestcontainersConfiguration.class).run(args);
    }

}
