package com.planificador.dto;

public class HabitoResumenResponse {

    private int porcentajeHoy;
    private int streakActual;
    private String mejorSemana;
    private String mejorDia;
    private int mejoraPorcentaje;

    public HabitoResumenResponse(int porcentajeHoy, int streakActual, String mejorSemana, String mejorDia, int mejoraPorcentaje) {
        this.porcentajeHoy = porcentajeHoy;
        this.streakActual = streakActual;
        this.mejorSemana = mejorSemana;
        this.mejorDia = mejorDia;
        this.mejoraPorcentaje = mejoraPorcentaje;
    }

    public int getPorcentajeHoy() { return porcentajeHoy; }
    public int getStreakActual() { return streakActual; }
    public String getMejorSemana() { return mejorSemana; }
    public String getMejorDia() { return mejorDia; }
    public int getMejoraPorcentaje() { return mejoraPorcentaje; }
}
