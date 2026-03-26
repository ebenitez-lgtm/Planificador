package com.planificador;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Clase principal de la aplicación Spring Boot.
 * @SpringBootApplication activa: auto-configuración, escaneo de componentes y esta clase como punto de entrada.
 */
@SpringBootApplication
public class PlanificadorApplication {

    public static void main(String[] args) {
        SpringApplication.run(PlanificadorApplication.class, args);
    }
}
