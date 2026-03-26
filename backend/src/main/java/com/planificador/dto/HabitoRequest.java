package com.planificador.dto;

public class HabitoRequest {

    private String nombre;
    private String descripcion;
    private String frecuencia;
    private String recordatorioHora;
    private Integer streakActual;
    private String color;

    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public String getDescripcion() { return descripcion; }
    public void setDescripcion(String descripcion) { this.descripcion = descripcion; }
    public String getFrecuencia() { return frecuencia; }
    public void setFrecuencia(String frecuencia) { this.frecuencia = frecuencia; }
    public String getRecordatorioHora() { return recordatorioHora; }
    public void setRecordatorioHora(String recordatorioHora) { this.recordatorioHora = recordatorioHora; }
    public Integer getStreakActual() { return streakActual; }
    public void setStreakActual(Integer streakActual) { this.streakActual = streakActual; }
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
}
