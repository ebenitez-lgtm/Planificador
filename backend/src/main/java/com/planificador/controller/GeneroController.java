package com.planificador.controller;

import com.planificador.dto.GeneroConCantidadResponse;
import com.planificador.dto.GeneroRequest;
import com.planificador.model.Genero;
import com.planificador.service.GeneroService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/generos")
public class GeneroController {

    private final GeneroService generoService;

    public GeneroController(GeneroService generoService) {
        this.generoService = generoService;
    }

    @GetMapping
    public List<Genero> list() {
        return generoService.findAll();
    }

    @GetMapping("/con-cantidad")
    public List<GeneroConCantidadResponse> listConCantidad() {
        return generoService.findAllConCantidad();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Genero> get(@PathVariable Long id) {
        Genero g = generoService.findById(id);
        return g != null ? ResponseEntity.ok(g) : ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<Genero> create(@RequestBody GeneroRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        Genero g = generoService.create(request.getNombre(), request.getIcono());
        return ResponseEntity.status(201).body(g);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Genero> update(@PathVariable Long id, @RequestBody GeneroRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        Genero g = generoService.update(id, request.getNombre(), request.getIcono());
        return g != null ? ResponseEntity.ok(g) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        return generoService.delete(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
