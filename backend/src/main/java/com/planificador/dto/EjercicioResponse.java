package com.planificador.dto;

import java.time.LocalDateTime;

public class EjercicioResponse {

    private Long id;
    private String nombre;
    private Long grupoMuscularId;
    private String grupoMuscularNombre;
    private Integer series;
    private Integer reps;
    private Integer pesoActual;
    private LocalDateTime createdAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public Long getGrupoMuscularId() { return grupoMuscularId; }
    public void setGrupoMuscularId(Long grupoMuscularId) { this.grupoMuscularId = grupoMuscularId; }
    public String getGrupoMuscularNombre() { return grupoMuscularNombre; }
    public void setGrupoMuscularNombre(String grupoMuscularNombre) { this.grupoMuscularNombre = grupoMuscularNombre; }
    public Integer getSeries() { return series; }
    public void setSeries(Integer series) { this.series = series; }
    public Integer getReps() { return reps; }
    public void setReps(Integer reps) { this.reps = reps; }
    public Integer getPesoActual() { return pesoActual; }
    public void setPesoActual(Integer pesoActual) { this.pesoActual = pesoActual; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
