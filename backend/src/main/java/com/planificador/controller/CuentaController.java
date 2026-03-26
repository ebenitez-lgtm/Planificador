package com.planificador.controller;

import com.planificador.dto.CuentaRequest;
import com.planificador.model.Cuenta;
import com.planificador.service.CuentaService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cuentas")
public class CuentaController {

    private final CuentaService cuentaService;

    public CuentaController(CuentaService cuentaService) {
        this.cuentaService = cuentaService;
    }

    @GetMapping
    public List<Cuenta> list() {
        return cuentaService.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Cuenta> get(@PathVariable Long id) {
        Cuenta c = cuentaService.findById(id);
        return c != null ? ResponseEntity.ok(c) : ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<Cuenta> create(@RequestBody CuentaRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        Cuenta c = cuentaService.create(request.getNombre(), request.getTipo(), request.getSaldo(), request.getColor());
        return ResponseEntity.status(201).body(c);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Cuenta> update(@PathVariable Long id, @RequestBody CuentaRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        Cuenta c = cuentaService.update(id, request.getNombre(), request.getTipo(), request.getSaldo(), request.getColor());
        return c != null ? ResponseEntity.ok(c) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        return cuentaService.delete(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
