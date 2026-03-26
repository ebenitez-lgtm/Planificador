package com.planificador.dto;

import java.time.LocalDate;

public class HabitoRegistroResponse {

    private Long habitoId;
    private LocalDate fecha;

    public HabitoRegistroResponse(Long habitoId, LocalDate fecha) {
        this.habitoId = habitoId;
        this.fecha = fecha;
    }

    public Long getHabitoId() { return habitoId; }
    public LocalDate getFecha() { return fecha; }
}
