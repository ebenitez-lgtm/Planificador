package com.planificador.dto;

public class EjercicioRequest {

    private String nombre;
    private Long grupoMuscularId;
    private Integer series;
    private Integer reps;
    private Integer pesoActual;

    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public Long getGrupoMuscularId() { return grupoMuscularId; }
    public void setGrupoMuscularId(Long grupoMuscularId) { this.grupoMuscularId = grupoMuscularId; }
    public Integer getSeries() { return series; }
    public void setSeries(Integer series) { this.series = series; }
    public Integer getReps() { return reps; }
    public void setReps(Integer reps) { this.reps = reps; }
    public Integer getPesoActual() { return pesoActual; }
    public void setPesoActual(Integer pesoActual) { this.pesoActual = pesoActual; }
}
