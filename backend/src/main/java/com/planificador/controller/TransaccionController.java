package com.planificador.controller;

import com.planificador.dto.TransaccionRequest;
import com.planificador.dto.TransaccionResponse;
import com.planificador.service.TransaccionService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/transacciones")
public class TransaccionController {

    private final TransaccionService transaccionService;

    public TransaccionController(TransaccionService transaccionService) {
        this.transaccionService = transaccionService;
    }

    @GetMapping
    public List<TransaccionResponse> list(
            @RequestParam(required = false) Long cuentaId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate desde,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate hasta) {
        if (cuentaId != null) {
            return transaccionService.findByCuentaId(cuentaId);
        }
        if (desde != null && hasta != null) {
            return transaccionService.findByFechaBetween(desde, hasta);
        }
        return transaccionService.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<TransaccionResponse> get(@PathVariable Long id) {
        TransaccionResponse t = transaccionService.findById(id);
        return t != null ? ResponseEntity.ok(t) : ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<TransaccionResponse> create(@RequestBody TransaccionRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        TransaccionResponse t = transaccionService.create(request);
        return t != null ? ResponseEntity.status(201).body(t) : ResponseEntity.badRequest().build();
    }

    @PutMapping("/{id}")
    public ResponseEntity<TransaccionResponse> update(@PathVariable Long id, @RequestBody TransaccionRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        TransaccionResponse t = transaccionService.update(id, request);
        return t != null ? ResponseEntity.ok(t) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        return transaccionService.delete(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
