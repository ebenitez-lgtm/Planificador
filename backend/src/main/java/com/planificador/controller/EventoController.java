package com.planificador.controller;

import com.planificador.dto.EventoRequest;
import com.planificador.model.Evento;
import com.planificador.service.EventoService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/eventos")
public class EventoController {

    private final EventoService eventoService;

    public EventoController(EventoService eventoService) {
        this.eventoService = eventoService;
    }

    @GetMapping
    public List<Evento> list() {
        return eventoService.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Evento> get(@PathVariable Long id) {
        Evento e = eventoService.findById(id);
        return e != null ? ResponseEntity.ok(e) : ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<Evento> create(@RequestBody EventoRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        Evento e = eventoService.create(request.getTitulo(), request.getFecha(), request.getHora(),
            request.getLugar(), request.getNotas());
        return ResponseEntity.status(201).body(e);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Evento> update(@PathVariable Long id, @RequestBody EventoRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        Evento e = eventoService.update(id, request.getTitulo(), request.getFecha(), request.getHora(),
            request.getLugar(), request.getNotas());
        return e != null ? ResponseEntity.ok(e) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        return eventoService.delete(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
