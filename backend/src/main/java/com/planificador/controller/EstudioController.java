package com.planificador.controller;

import com.planificador.dto.EstudioRequest;
import com.planificador.model.Estudio;
import com.planificador.service.EstudioService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/estudios")
public class EstudioController {

    private final EstudioService estudioService;

    public EstudioController(EstudioService estudioService) {
        this.estudioService = estudioService;
    }

    @GetMapping
    public List<Estudio> list() {
        return estudioService.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Estudio> get(@PathVariable Long id) {
        Estudio e = estudioService.findById(id);
        return e != null ? ResponseEntity.ok(e) : ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<Estudio> create(@RequestBody EstudioRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        Estudio e = estudioService.create(request.getMateria(), request.getTema(), request.getFecha(),
            request.getHoraInicio(), request.getDuracionMinutos(), request.getNotas());
        return ResponseEntity.status(201).body(e);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Estudio> update(@PathVariable Long id, @RequestBody EstudioRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        Estudio e = estudioService.update(id, request.getMateria(), request.getTema(), request.getFecha(),
            request.getHoraInicio(), request.getDuracionMinutos(), request.getNotas());
        return e != null ? ResponseEntity.ok(e) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        return estudioService.delete(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
