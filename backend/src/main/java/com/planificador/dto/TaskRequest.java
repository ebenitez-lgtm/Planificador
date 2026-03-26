package com.planificador.dto;

import java.time.LocalDate;

public class TaskRequest {

    private Long projectId;
    private String title;
    private String description;
    private Boolean completed;
    private String tipo;
    private String estado;
    private String prioridad;
    private LocalDate fechaLimite;
    private String plataforma;
    private String cliente;
    private String campania;
    private String materia;

    public Long getProjectId() { return projectId; }
    public void setProjectId(Long projectId) { this.projectId = projectId; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public Boolean getCompleted() { return completed; }
    public void setCompleted(Boolean completed) { this.completed = completed; }
    public String getTipo() { return tipo; }
    public void setTipo(String tipo) { this.tipo = tipo; }
    public String getEstado() { return estado; }
    public void setEstado(String estado) { this.estado = estado; }
    public String getPrioridad() { return prioridad; }
    public void setPrioridad(String prioridad) { this.prioridad = prioridad; }
    public LocalDate getFechaLimite() { return fechaLimite; }
    public void setFechaLimite(LocalDate fechaLimite) { this.fechaLimite = fechaLimite; }
    public String getPlataforma() { return plataforma; }
    public void setPlataforma(String plataforma) { this.plataforma = plataforma; }
    public String getCliente() { return cliente; }
    public void setCliente(String cliente) { this.cliente = cliente; }
    public String getCampania() { return campania; }
    public void setCampania(String campania) { this.campania = campania; }
    public String getMateria() { return materia; }
    public void setMateria(String materia) { this.materia = materia; }
}
