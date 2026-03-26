package com.planificador.controller;

import com.planificador.dto.EntrenamientoRequest;
import com.planificador.model.Entrenamiento;
import com.planificador.service.EntrenamientoService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/entrenamientos")
public class EntrenamientoController {

    private final EntrenamientoService entrenamientoService;

    public EntrenamientoController(EntrenamientoService entrenamientoService) {
        this.entrenamientoService = entrenamientoService;
    }

    @GetMapping
    public List<Entrenamiento> list() {
        return entrenamientoService.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Entrenamiento> get(@PathVariable Long id) {
        Entrenamiento e = entrenamientoService.findById(id);
        return e != null ? ResponseEntity.ok(e) : ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<Entrenamiento> create(@RequestBody EntrenamientoRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        Entrenamiento e = entrenamientoService.create(request.getNombre(), request.getFecha(), request.getDuracionMinutos(),
            request.getGruposMusculares(), request.getCompletado(), request.getEjercicios(), request.getNotas());
        return ResponseEntity.status(201).body(e);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Entrenamiento> update(@PathVariable Long id, @RequestBody EntrenamientoRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        Entrenamiento e = entrenamientoService.update(id, request.getNombre(), request.getFecha(), request.getDuracionMinutos(),
            request.getGruposMusculares(), request.getCompletado(), request.getEjercicios(), request.getNotas());
        return e != null ? ResponseEntity.ok(e) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        return entrenamientoService.delete(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }

    @PatchMapping("/{id}/completado")
    public ResponseEntity<Entrenamiento> toggleCompletado(@PathVariable Long id, @RequestParam boolean completado) {
        Entrenamiento e = entrenamientoService.toggleCompletado(id, completado);
        return e != null ? ResponseEntity.ok(e) : ResponseEntity.notFound().build();
    }

    @GetMapping("/por-fecha")
    public List<Entrenamiento> porFecha(@RequestParam String fecha) {
        return entrenamientoService.findByFecha(fecha);
    }
}
