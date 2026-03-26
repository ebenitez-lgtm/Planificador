package com.planificador.controller;

import com.planificador.dto.TransactionRequest;
import com.planificador.model.Transaction;
import com.planificador.service.FinanceService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/finanzas")
public class FinanceController {

    private final FinanceService financeService;

    public FinanceController(FinanceService financeService) {
        this.financeService = financeService;
    }

    @GetMapping
    public List<Transaction> list(@RequestParam(required = false) Integer anio, @RequestParam(required = false) Integer mes) {
        if (anio != null && mes != null) {
            return financeService.findByMonth(anio, mes);
        }
        return financeService.findAll();
    }

    @GetMapping("/resumen")
    public Map<String, BigDecimal> resumen(@RequestParam(defaultValue = "2026") int anio,
                                           @RequestParam(defaultValue = "3") int mes) {
        return financeService.getSummary(anio, mes);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Transaction> get(@PathVariable Long id) {
        Transaction t = financeService.findById(id);
        return t != null ? ResponseEntity.ok(t) : ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<Transaction> create(@RequestBody TransactionRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        Transaction t = financeService.create(request.getType(), request.getAmount(), request.getCategory(),
            request.getDescription(), request.getDate());
        return ResponseEntity.status(201).body(t);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Transaction> update(@PathVariable Long id, @RequestBody TransactionRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        Transaction t = financeService.update(id, request.getType(), request.getAmount(), request.getCategory(),
            request.getDescription(), request.getDate());
        return t != null ? ResponseEntity.ok(t) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        return financeService.delete(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
