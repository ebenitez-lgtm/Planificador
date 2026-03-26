package com.planificador.service;

import com.planificador.dto.GeneroConCantidadResponse;
import com.planificador.model.Genero;
import com.planificador.repository.GeneroRepository;
import com.planificador.repository.LibroRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class GeneroService {

    private final GeneroRepository generoRepository;
    private final LibroRepository libroRepository;

    public GeneroService(GeneroRepository generoRepository, LibroRepository libroRepository) {
        this.generoRepository = generoRepository;
        this.libroRepository = libroRepository;
    }

    public List<Genero> findAll() {
        return generoRepository.findAll();
    }

    public List<GeneroConCantidadResponse> findAllConCantidad() {
        return generoRepository.findAll().stream()
            .map(g -> new GeneroConCantidadResponse(
                g.getId(), g.getNombre(), g.getIcono(),
                libroRepository.countByGeneroId(g.getId())))
            .collect(Collectors.toList());
    }

    public Genero findById(Long id) {
        return generoRepository.findById(id).orElse(null);
    }

    public Genero create(String nombre, String icono) {
        Genero g = new Genero();
        g.setNombre(nombre != null ? nombre : "");
        g.setIcono(icono);
        return generoRepository.save(g);
    }

    public Genero update(Long id, String nombre, String icono) {
        Genero g = generoRepository.findById(id).orElse(null);
        if (g == null) return null;
        if (nombre != null) g.setNombre(nombre);
        if (icono != null) g.setIcono(icono);
        return generoRepository.save(g);
    }

    public boolean delete(Long id) {
        if (!generoRepository.existsById(id)) return false;
        generoRepository.deleteById(id);
        return true;
    }
}
