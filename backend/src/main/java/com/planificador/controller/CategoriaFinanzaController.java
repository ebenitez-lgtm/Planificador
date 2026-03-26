package com.planificador.controller;

import com.planificador.dto.CategoriaFinanzaRequest;
import com.planificador.model.CategoriaFinanza;
import com.planificador.service.CategoriaFinanzaService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categorias-finanza")
public class CategoriaFinanzaController {

    private final CategoriaFinanzaService categoriaService;

    public CategoriaFinanzaController(CategoriaFinanzaService categoriaService) {
        this.categoriaService = categoriaService;
    }

    @GetMapping
    public List<CategoriaFinanza> list() {
        return categoriaService.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<CategoriaFinanza> get(@PathVariable Long id) {
        CategoriaFinanza c = categoriaService.findById(id);
        return c != null ? ResponseEntity.ok(c) : ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<CategoriaFinanza> create(@RequestBody CategoriaFinanzaRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        CategoriaFinanza c = categoriaService.create(request.getNombre(), request.getColor());
        return ResponseEntity.status(201).body(c);
    }

    @PutMapping("/{id}")
    public ResponseEntity<CategoriaFinanza> update(@PathVariable Long id, @RequestBody CategoriaFinanzaRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        CategoriaFinanza c = categoriaService.update(id, request.getNombre(), request.getColor());
        return c != null ? ResponseEntity.ok(c) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        return categoriaService.delete(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
