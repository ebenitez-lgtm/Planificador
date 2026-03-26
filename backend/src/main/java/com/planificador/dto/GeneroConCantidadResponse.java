package com.planificador.dto;

public class GeneroConCantidadResponse {

    private Long id;
    private String nombre;
    private String icono;
    private long cantidadLibros;

    public GeneroConCantidadResponse(Long id, String nombre, String icono, long cantidadLibros) {
        this.id = id;
        this.nombre = nombre;
        this.icono = icono;
        this.cantidadLibros = cantidadLibros;
    }

    public Long getId() { return id; }
    public String getNombre() { return nombre; }
    public String getIcono() { return icono; }
    public long getCantidadLibros() { return cantidadLibros; }
}
