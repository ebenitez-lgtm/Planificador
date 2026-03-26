package com.planificador.model;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "planes_comida")
public class PlanComida {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "fecha", nullable = false, length = 10)
    private String fecha;

    @Column(nullable = false, length = 50)
    private String tipo; // desayuno, almuerzo, cena, colacion

    @Column(nullable = false, columnDefinition = "TEXT")
    private String descripcion;

    @Column(name = "calorias")
    private Integer calorias;

    @Column(columnDefinition = "TEXT")
    private String notas;

    @Column(name = "imagen_url", length = 500)
    private String imagenUrl;

    @Column(name = "puntuacion")
    private Integer puntuacion;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    public PlanComida() {}

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getFecha() { return fecha; }
    public void setFecha(String fecha) { this.fecha = fecha; }
    public String getTipo() { return tipo; }
    public void setTipo(String tipo) { this.tipo = tipo; }
    public String getDescripcion() { return descripcion; }
    public void setDescripcion(String descripcion) { this.descripcion = descripcion; }
    public Integer getCalorias() { return calorias; }
    public void setCalorias(Integer calorias) { this.calorias = calorias; }
    public String getNotas() { return notas; }
    public void setNotas(String notas) { this.notas = notas; }
    public String getImagenUrl() { return imagenUrl; }
    public void setImagenUrl(String imagenUrl) { this.imagenUrl = imagenUrl; }
    public Integer getPuntuacion() { return puntuacion; }
    public void setPuntuacion(Integer puntuacion) { this.puntuacion = puntuacion; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
