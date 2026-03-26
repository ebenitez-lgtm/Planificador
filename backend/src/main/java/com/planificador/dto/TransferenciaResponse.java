package com.planificador.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class TransferenciaResponse {

    private Long id;
    private Long cuentaOrigenId;
    private String cuentaOrigenNombre;
    private Long cuentaDestinoId;
    private String cuentaDestinoNombre;
    private BigDecimal monto;
    private LocalDate fecha;
    private String notas;
    private LocalDateTime createdAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getCuentaOrigenId() { return cuentaOrigenId; }
    public void setCuentaOrigenId(Long cuentaOrigenId) { this.cuentaOrigenId = cuentaOrigenId; }
    public String getCuentaOrigenNombre() { return cuentaOrigenNombre; }
    public void setCuentaOrigenNombre(String cuentaOrigenNombre) { this.cuentaOrigenNombre = cuentaOrigenNombre; }
    public Long getCuentaDestinoId() { return cuentaDestinoId; }
    public void setCuentaDestinoId(Long cuentaDestinoId) { this.cuentaDestinoId = cuentaDestinoId; }
    public String getCuentaDestinoNombre() { return cuentaDestinoNombre; }
    public void setCuentaDestinoNombre(String cuentaDestinoNombre) { this.cuentaDestinoNombre = cuentaDestinoNombre; }
    public BigDecimal getMonto() { return monto; }
    public void setMonto(BigDecimal monto) { this.monto = monto; }
    public LocalDate getFecha() { return fecha; }
    public void setFecha(LocalDate fecha) { this.fecha = fecha; }
    public String getNotas() { return notas; }
    public void setNotas(String notas) { this.notas = notas; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
