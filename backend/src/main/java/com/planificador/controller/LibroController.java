package com.planificador.controller;

import com.planificador.dto.LibroRequest;
import com.planificador.dto.LibroResponse;
import com.planificador.service.LibroService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/libros")
public class LibroController {

    private final LibroService libroService;

    public LibroController(LibroService libroService) {
        this.libroService = libroService;
    }

    @GetMapping
    public List<LibroResponse> list(@RequestParam(required = false) String estado) {
        return libroService.findByEstado(estado);
    }

    @GetMapping("/{id}")
    public ResponseEntity<LibroResponse> get(@PathVariable Long id) {
        LibroResponse l = libroService.findById(id);
        return l != null ? ResponseEntity.ok(l) : ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<LibroResponse> create(@RequestBody LibroRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        LibroResponse l = libroService.create(request);
        return l != null ? ResponseEntity.status(201).body(l) : ResponseEntity.badRequest().build();
    }

    @PutMapping("/{id}")
    public ResponseEntity<LibroResponse> update(@PathVariable Long id, @RequestBody LibroRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        LibroResponse l = libroService.update(id, request);
        return l != null ? ResponseEntity.ok(l) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        return libroService.delete(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
