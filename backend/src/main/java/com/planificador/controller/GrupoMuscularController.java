package com.planificador.controller;

import com.planificador.dto.GrupoMuscularConCantidadResponse;
import com.planificador.dto.GrupoMuscularRequest;
import com.planificador.model.GrupoMuscular;
import com.planificador.service.GrupoMuscularService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/grupos-musculares")
public class GrupoMuscularController {

    private final GrupoMuscularService grupoService;

    public GrupoMuscularController(GrupoMuscularService grupoService) {
        this.grupoService = grupoService;
    }

    @GetMapping
    public List<GrupoMuscular> list() {
        return grupoService.findAll();
    }

    @GetMapping("/con-cantidad")
    public List<GrupoMuscularConCantidadResponse> listConCantidad() {
        return grupoService.findAllConCantidad();
    }

    @GetMapping("/{id}")
    public ResponseEntity<GrupoMuscular> get(@PathVariable Long id) {
        GrupoMuscular g = grupoService.findById(id);
        return g != null ? ResponseEntity.ok(g) : ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<GrupoMuscular> create(@RequestBody GrupoMuscularRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        GrupoMuscular g = grupoService.create(request.getNombre(), request.getImagenUrl());
        return ResponseEntity.status(201).body(g);
    }

    @PutMapping("/{id}")
    public ResponseEntity<GrupoMuscular> update(@PathVariable Long id, @RequestBody GrupoMuscularRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        GrupoMuscular g = grupoService.update(id, request.getNombre(), request.getImagenUrl());
        return g != null ? ResponseEntity.ok(g) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        return grupoService.delete(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
