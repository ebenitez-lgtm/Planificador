package com.planificador.controller;

import com.planificador.dto.PlanComidaRequest;
import com.planificador.model.PlanComida;
import com.planificador.service.PlanComidaService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/planes-comida")
public class PlanComidaController {

    private final PlanComidaService planComidaService;

    public PlanComidaController(PlanComidaService planComidaService) {
        this.planComidaService = planComidaService;
    }

    @GetMapping
    public List<PlanComida> list() {
        return planComidaService.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<PlanComida> get(@PathVariable Long id) {
        PlanComida p = planComidaService.findById(id);
        return p != null ? ResponseEntity.ok(p) : ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<PlanComida> create(@RequestBody PlanComidaRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        PlanComida p = planComidaService.create(request.getFecha(), request.getTipo(), request.getDescripcion(),
            request.getCalorias(), request.getNotas(), request.getImagenUrl(), request.getPuntuacion());
        return ResponseEntity.status(201).body(p);
    }

    @PutMapping("/{id}")
    public ResponseEntity<PlanComida> update(@PathVariable Long id, @RequestBody PlanComidaRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        PlanComida p = planComidaService.update(id, request.getFecha(), request.getTipo(), request.getDescripcion(),
            request.getCalorias(), request.getNotas(), request.getImagenUrl(), request.getPuntuacion());
        return p != null ? ResponseEntity.ok(p) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        return planComidaService.delete(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
