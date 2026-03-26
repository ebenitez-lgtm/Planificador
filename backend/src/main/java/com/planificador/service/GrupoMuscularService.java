package com.planificador.service;

import com.planificador.dto.GrupoMuscularConCantidadResponse;
import com.planificador.model.GrupoMuscular;
import com.planificador.repository.EjercicioRepository;
import com.planificador.repository.GrupoMuscularRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class GrupoMuscularService {

    private final GrupoMuscularRepository grupoRepository;
    private final EjercicioRepository ejercicioRepository;

    public GrupoMuscularService(GrupoMuscularRepository grupoRepository, EjercicioRepository ejercicioRepository) {
        this.grupoRepository = grupoRepository;
        this.ejercicioRepository = ejercicioRepository;
    }

    public List<GrupoMuscular> findAll() {
        return grupoRepository.findAll();
    }

    public List<GrupoMuscularConCantidadResponse> findAllConCantidad() {
        return grupoRepository.findAll().stream()
            .map(g -> new GrupoMuscularConCantidadResponse(
                g.getId(), g.getNombre(), g.getImagenUrl(),
                ejercicioRepository.countByGrupoMuscularId(g.getId())))
            .collect(Collectors.toList());
    }

    public GrupoMuscular findById(Long id) {
        return grupoRepository.findById(id).orElse(null);
    }

    public GrupoMuscular create(String nombre, String imagenUrl) {
        GrupoMuscular g = new GrupoMuscular();
        g.setNombre(nombre != null ? nombre : "");
        g.setImagenUrl(imagenUrl);
        return grupoRepository.save(g);
    }

    public GrupoMuscular update(Long id, String nombre, String imagenUrl) {
        GrupoMuscular g = grupoRepository.findById(id).orElse(null);
        if (g == null) return null;
        if (nombre != null) g.setNombre(nombre);
        if (imagenUrl != null) g.setImagenUrl(imagenUrl);
        return grupoRepository.save(g);
    }

    public boolean delete(Long id) {
        if (!grupoRepository.existsById(id)) return false;
        grupoRepository.deleteById(id);
        return true;
    }
}
