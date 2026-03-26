package com.planificador.controller;

import com.planificador.dto.MateriaRequest;
import com.planificador.model.Materia;
import com.planificador.service.MateriaService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/materias")
public class MateriaController {

    private final MateriaService materiaService;

    public MateriaController(MateriaService materiaService) {
        this.materiaService = materiaService;
    }

    @GetMapping
    public List<Materia> list() {
        return materiaService.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Materia> get(@PathVariable Long id) {
        Materia m = materiaService.findById(id);
        return m != null ? ResponseEntity.ok(m) : ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<Materia> create(@RequestBody MateriaRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        Materia m = materiaService.create(request.getNombre(), request.getProfesor(), request.getLink(), request.getColor());
        return ResponseEntity.status(201).body(m);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Materia> update(@PathVariable Long id, @RequestBody MateriaRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        Materia m = materiaService.update(id, request.getNombre(), request.getProfesor(), request.getLink(), request.getColor());
        return m != null ? ResponseEntity.ok(m) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        return materiaService.delete(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
