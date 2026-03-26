package com.planificador.dto;

public class EntrenamientoRequest {

    private String nombre;
    private String fecha;
    private Integer duracionMinutos;
    private String gruposMusculares;
    private Boolean completado;
    private String ejercicios;
    private String notas;

    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public String getFecha() { return fecha; }
    public void setFecha(String fecha) { this.fecha = fecha; }
    public Integer getDuracionMinutos() { return duracionMinutos; }
    public void setDuracionMinutos(Integer duracionMinutos) { this.duracionMinutos = duracionMinutos; }
    public String getGruposMusculares() { return gruposMusculares; }
    public void setGruposMusculares(String gruposMusculares) { this.gruposMusculares = gruposMusculares; }
    public Boolean getCompletado() { return completado; }
    public void setCompletado(Boolean completado) { this.completado = completado; }
    public String getEjercicios() { return ejercicios; }
    public void setEjercicios(String ejercicios) { this.ejercicios = ejercicios; }
    public String getNotas() { return notas; }
    public void setNotas(String notas) { this.notas = notas; }
}
