package com.planificador.service;

import com.planificador.model.Entrenamiento;
import com.planificador.repository.EntrenamientoRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class EntrenamientoService {

    private final EntrenamientoRepository entrenamientoRepository;

    public EntrenamientoService(EntrenamientoRepository entrenamientoRepository) {
        this.entrenamientoRepository = entrenamientoRepository;
    }

    public List<Entrenamiento> findAll() {
        return entrenamientoRepository.findAllByOrderByFechaDesc();
    }

    public Entrenamiento findById(Long id) {
        return entrenamientoRepository.findById(id).orElse(null);
    }

    public List<Entrenamiento> findByFecha(String fecha) {
        return fecha != null ? entrenamientoRepository.findByFecha(fecha) : List.of();
    }

    public Entrenamiento toggleCompletado(Long id, boolean completado) {
        Entrenamiento e = entrenamientoRepository.findById(id).orElse(null);
        if (e == null) return null;
        e.setCompletado(completado);
        return entrenamientoRepository.save(e);
    }

    public Entrenamiento create(String nombre, String fecha, Integer duracionMinutos, String gruposMusculares, Boolean completado, String ejercicios, String notas) {
        Entrenamiento e = new Entrenamiento();
        e.setNombre(nombre != null ? nombre : "");
        e.setFecha(fecha != null ? fecha : "");
        e.setDuracionMinutos(duracionMinutos);
        e.setGruposMusculares(gruposMusculares);
        e.setCompletado(completado != null ? completado : false);
        e.setEjercicios(ejercicios);
        e.setNotas(notas);
        return entrenamientoRepository.save(e);
    }

    public Entrenamiento update(Long id, String nombre, String fecha, Integer duracionMinutos, String gruposMusculares, Boolean completado, String ejercicios, String notas) {
        Entrenamiento e = entrenamientoRepository.findById(id).orElse(null);
        if (e == null) return null;
        if (nombre != null) e.setNombre(nombre);
        if (fecha != null) e.setFecha(fecha);
        if (duracionMinutos != null) e.setDuracionMinutos(duracionMinutos);
        if (gruposMusculares != null) e.setGruposMusculares(gruposMusculares);
        if (completado != null) e.setCompletado(completado);
        if (ejercicios != null) e.setEjercicios(ejercicios);
        if (notas != null) e.setNotas(notas);
        return entrenamientoRepository.save(e);
    }

    public boolean delete(Long id) {
        if (!entrenamientoRepository.existsById(id)) return false;
        entrenamientoRepository.deleteById(id);
        return true;
    }
}
