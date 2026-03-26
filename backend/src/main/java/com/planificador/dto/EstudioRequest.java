package com.planificador.dto;

public class EstudioRequest {

    private String materia;
    private String tema;
    private String fecha;
    private String horaInicio;
    private Integer duracionMinutos;
    private String notas;

    public String getMateria() { return materia; }
    public void setMateria(String materia) { this.materia = materia; }
    public String getTema() { return tema; }
    public void setTema(String tema) { this.tema = tema; }
    public String getFecha() { return fecha; }
    public void setFecha(String fecha) { this.fecha = fecha; }
    public String getHoraInicio() { return horaInicio; }
    public void setHoraInicio(String horaInicio) { this.horaInicio = horaInicio; }
    public Integer getDuracionMinutos() { return duracionMinutos; }
    public void setDuracionMinutos(Integer duracionMinutos) { this.duracionMinutos = duracionMinutos; }
    public String getNotas() { return notas; }
    public void setNotas(String notas) { this.notas = notas; }
}
