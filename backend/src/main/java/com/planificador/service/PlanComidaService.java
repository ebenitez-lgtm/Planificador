package com.planificador.service;

import com.planificador.model.PlanComida;
import com.planificador.repository.PlanComidaRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PlanComidaService {

    private final PlanComidaRepository planComidaRepository;

    public PlanComidaService(PlanComidaRepository planComidaRepository) {
        this.planComidaRepository = planComidaRepository;
    }

    public List<PlanComida> findAll() {
        return planComidaRepository.findAllByOrderByFechaDesc();
    }

    public PlanComida findById(Long id) {
        return planComidaRepository.findById(id).orElse(null);
    }

    public PlanComida create(String fecha, String tipo, String descripcion, Integer calorias, String notas, String imagenUrl, Integer puntuacion) {
        PlanComida p = new PlanComida();
        p.setFecha(fecha != null ? fecha : "");
        p.setTipo(tipo != null ? tipo : "almuerzo");
        p.setDescripcion(descripcion != null ? descripcion : "");
        p.setCalorias(calorias);
        p.setNotas(notas);
        p.setImagenUrl(imagenUrl);
        p.setPuntuacion(puntuacion);
        return planComidaRepository.save(p);
    }

    public PlanComida update(Long id, String fecha, String tipo, String descripcion, Integer calorias, String notas, String imagenUrl, Integer puntuacion) {
        PlanComida p = planComidaRepository.findById(id).orElse(null);
        if (p == null) return null;
        if (fecha != null) p.setFecha(fecha);
        if (tipo != null) p.setTipo(tipo);
        if (descripcion != null) p.setDescripcion(descripcion);
        if (calorias != null) p.setCalorias(calorias);
        if (notas != null) p.setNotas(notas);
        if (imagenUrl != null) p.setImagenUrl(imagenUrl);
        if (puntuacion != null) p.setPuntuacion(puntuacion);
        return planComidaRepository.save(p);
    }

    public boolean delete(Long id) {
        if (!planComidaRepository.existsById(id)) return false;
        planComidaRepository.deleteById(id);
        return true;
    }
}
