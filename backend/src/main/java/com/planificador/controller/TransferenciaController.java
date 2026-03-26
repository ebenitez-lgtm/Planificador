package com.planificador.controller;

import com.planificador.dto.TransferenciaRequest;
import com.planificador.dto.TransferenciaResponse;
import com.planificador.service.TransferenciaService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/transferencias")
public class TransferenciaController {

    private final TransferenciaService transferenciaService;

    public TransferenciaController(TransferenciaService transferenciaService) {
        this.transferenciaService = transferenciaService;
    }

    @GetMapping
    public List<TransferenciaResponse> list(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate desde,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate hasta) {
        if (desde != null && hasta != null) {
            return transferenciaService.findByFechaBetween(desde, hasta);
        }
        return transferenciaService.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<TransferenciaResponse> get(@PathVariable Long id) {
        TransferenciaResponse t = transferenciaService.findById(id);
        return t != null ? ResponseEntity.ok(t) : ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<TransferenciaResponse> create(@RequestBody TransferenciaRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        TransferenciaResponse t = transferenciaService.create(request);
        return t != null ? ResponseEntity.status(201).body(t) : ResponseEntity.badRequest().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        return transferenciaService.delete(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
