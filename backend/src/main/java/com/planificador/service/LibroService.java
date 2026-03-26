package com.planificador.service;

import com.planificador.dto.LibroRequest;
import com.planificador.dto.LibroResponse;
import com.planificador.model.Genero;
import com.planificador.model.Libro;
import com.planificador.repository.LibroRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class LibroService {

    private final LibroRepository libroRepository;
    private final GeneroService generoService;

    public LibroService(LibroRepository libroRepository, GeneroService generoService) {
        this.libroRepository = libroRepository;
        this.generoService = generoService;
    }

    private LibroResponse toResponse(Libro l) {
        LibroResponse r = new LibroResponse();
        r.setId(l.getId());
        r.setTitulo(l.getTitulo());
        r.setAutor(l.getAutor());
        if (l.getGenero() != null) {
            r.setGeneroId(l.getGenero().getId());
            r.setGeneroNombre(l.getGenero().getNombre());
        }
        r.setImagenUrl(l.getImagenUrl());
        r.setEstado(l.getEstado() != null ? l.getEstado() : "pendiente");
        r.setNotas(l.getNotas());
        r.setCreatedAt(l.getCreatedAt());
        return r;
    }

    public List<LibroResponse> findAll() {
        return libroRepository.findAll().stream()
            .sorted((a, b) -> (a.getTitulo() != null ? a.getTitulo() : "").compareTo(b.getTitulo() != null ? b.getTitulo() : ""))
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    public List<LibroResponse> findByEstado(String estado) {
        if (estado == null || estado.isBlank() || "todos".equalsIgnoreCase(estado)) {
            return findAll();
        }
        return libroRepository.findByEstadoOrderByTituloAsc(estado).stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    public LibroResponse findById(Long id) {
        Libro l = libroRepository.findById(id).orElse(null);
        return l != null ? toResponse(l) : null;
    }

    public LibroResponse create(LibroRequest req) {
        if (req == null || req.getTitulo() == null || req.getTitulo().isBlank())
            return null;
        Libro l = new Libro();
        l.setTitulo(req.getTitulo().trim());
        l.setAutor(req.getAutor());
        l.setImagenUrl(req.getImagenUrl());
        l.setEstado(req.getEstado() != null ? req.getEstado() : "pendiente");
        l.setNotas(req.getNotas());
        if (req.getGeneroId() != null) {
            Genero g = generoService.findById(req.getGeneroId());
            if (g != null) l.setGenero(g);
        }
        return toResponse(libroRepository.save(l));
    }

    public LibroResponse update(Long id, LibroRequest req) {
        Libro l = libroRepository.findById(id).orElse(null);
        if (l == null || req == null) return null;
        if (req.getTitulo() != null) l.setTitulo(req.getTitulo().trim());
        if (req.getAutor() != null) l.setAutor(req.getAutor());
        if (req.getImagenUrl() != null) l.setImagenUrl(req.getImagenUrl());
        if (req.getEstado() != null) l.setEstado(req.getEstado());
        if (req.getNotas() != null) l.setNotas(req.getNotas());
        if (req.getGeneroId() != null) {
            Genero g = generoService.findById(req.getGeneroId());
            l.setGenero(g);
        }
        return toResponse(libroRepository.save(l));
    }

    public boolean delete(Long id) {
        if (!libroRepository.existsById(id)) return false;
        libroRepository.deleteById(id);
        return true;
    }
}
