package com.planificador.dto;

public class GrupoMuscularConCantidadResponse {

    private Long id;
    private String nombre;
    private String imagenUrl;
    private long cantidadEjercicios;

    public GrupoMuscularConCantidadResponse(Long id, String nombre, String imagenUrl, long cantidadEjercicios) {
        this.id = id;
        this.nombre = nombre;
        this.imagenUrl = imagenUrl;
        this.cantidadEjercicios = cantidadEjercicios;
    }

    public Long getId() { return id; }
    public String getNombre() { return nombre; }
    public String getImagenUrl() { return imagenUrl; }
    public long getCantidadEjercicios() { return cantidadEjercicios; }
}
