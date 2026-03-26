package com.planificador.dto;

public class TripSummaryResponse {

    private long viajesRealizados;
    private long paisesVisitados;
    private long ciudadesVisitadas;

    public TripSummaryResponse(long viajesRealizados, long paisesVisitados, long ciudadesVisitadas) {
        this.viajesRealizados = viajesRealizados;
        this.paisesVisitados = paisesVisitados;
        this.ciudadesVisitadas = ciudadesVisitadas;
    }

    public long getViajesRealizados() { return viajesRealizados; }
    public long getPaisesVisitados() { return paisesVisitados; }
    public long getCiudadesVisitadas() { return ciudadesVisitadas; }
}
