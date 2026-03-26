package com.planificador.controller;

import com.planificador.dto.EjercicioRequest;
import com.planificador.dto.EjercicioResponse;
import com.planificador.service.EjercicioService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ejercicios")
public class EjercicioController {

    private final EjercicioService ejercicioService;

    public EjercicioController(EjercicioService ejercicioService) {
        this.ejercicioService = ejercicioService;
    }

    @GetMapping
    public List<EjercicioResponse> list(@RequestParam(required = false) Long grupoMuscularId) {
        if (grupoMuscularId != null) {
            return ejercicioService.findByGrupoMuscularId(grupoMuscularId);
        }
        return ejercicioService.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<EjercicioResponse> get(@PathVariable Long id) {
        EjercicioResponse e = ejercicioService.findById(id);
        return e != null ? ResponseEntity.ok(e) : ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<EjercicioResponse> create(@RequestBody EjercicioRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        EjercicioResponse e = ejercicioService.create(request);
        return e != null ? ResponseEntity.status(201).body(e) : ResponseEntity.badRequest().build();
    }

    @PutMapping("/{id}")
    public ResponseEntity<EjercicioResponse> update(@PathVariable Long id, @RequestBody EjercicioRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        EjercicioResponse e = ejercicioService.update(id, request);
        return e != null ? ResponseEntity.ok(e) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        return ejercicioService.delete(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
