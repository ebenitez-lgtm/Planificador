package com.planificador.service;

import com.planificador.model.Habito;
import com.planificador.repository.HabitoRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class HabitoService {

    private final HabitoRepository habitoRepository;

    public HabitoService(HabitoRepository habitoRepository) {
        this.habitoRepository = habitoRepository;
    }

    public List<Habito> findAll() {
        return habitoRepository.findAll();
    }

    public Habito findById(Long id) {
        return habitoRepository.findById(id).orElse(null);
    }

    public Habito create(String nombre, String descripcion, String frecuencia, String recordatorioHora, Integer streakActual, String color) {
        Habito h = new Habito();
        h.setNombre(nombre != null ? nombre : "");
        h.setDescripcion(descripcion);
        h.setFrecuencia(frecuencia != null ? frecuencia : "diario");
        h.setRecordatorioHora(recordatorioHora);
        h.setStreakActual(streakActual != null ? streakActual : 0);
        h.setColor(color);
        return habitoRepository.save(h);
    }

    public Habito update(Long id, String nombre, String descripcion, String frecuencia, String recordatorioHora, Integer streakActual, String color) {
        Habito h = habitoRepository.findById(id).orElse(null);
        if (h == null) return null;
        if (nombre != null) h.setNombre(nombre);
        if (descripcion != null) h.setDescripcion(descripcion);
        if (frecuencia != null) h.setFrecuencia(frecuencia);
        if (recordatorioHora != null) h.setRecordatorioHora(recordatorioHora);
        if (streakActual != null) h.setStreakActual(streakActual);
        if (color != null) h.setColor(color);
        return habitoRepository.save(h);
    }

    public boolean delete(Long id) {
        if (!habitoRepository.existsById(id)) return false;
        habitoRepository.deleteById(id);
        return true;
    }
}
