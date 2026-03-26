package com.planificador.controller;

import com.planificador.dto.HabitoRegistroResponse;
import com.planificador.dto.HabitoRequest;
import com.planificador.dto.HabitoResumenResponse;
import com.planificador.model.Habito;
import com.planificador.service.HabitoRegistroService;
import com.planificador.service.HabitoService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/habitos")
public class HabitoController {

    private final HabitoService habitoService;
    private final HabitoRegistroService registroService;

    public HabitoController(HabitoService habitoService, HabitoRegistroService registroService) {
        this.habitoService = habitoService;
        this.registroService = registroService;
    }

    @GetMapping
    public List<Habito> list() {
        return habitoService.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Habito> get(@PathVariable Long id) {
        Habito h = habitoService.findById(id);
        return h != null ? ResponseEntity.ok(h) : ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<Habito> create(@RequestBody HabitoRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        Habito h = habitoService.create(request.getNombre(), request.getDescripcion(), request.getFrecuencia(),
            request.getRecordatorioHora(), request.getStreakActual(), request.getColor());
        return ResponseEntity.status(201).body(h);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Habito> update(@PathVariable Long id, @RequestBody HabitoRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        Habito h = habitoService.update(id, request.getNombre(), request.getDescripcion(), request.getFrecuencia(),
            request.getRecordatorioHora(), request.getStreakActual(), request.getColor());
        return h != null ? ResponseEntity.ok(h) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        return habitoService.delete(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }

    @GetMapping("/registros")
    public List<HabitoRegistroResponse> registros(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fecha,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate desde,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate hasta) {
        if (fecha != null) {
            Map<Long, Boolean> map = registroService.getCompletadosPorFecha(fecha);
            return map.entrySet().stream()
                .filter(Map.Entry::getValue)
                .map(e -> new HabitoRegistroResponse(e.getKey(), fecha))
                .toList();
        }
        if (desde != null && hasta != null) {
            return registroService.getRegistrosEntre(desde, hasta);
        }
        return List.of();
    }

    @GetMapping("/registros/completados")
    public Map<Long, Boolean> completadosHoy(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fecha) {
        return registroService.getCompletadosPorFecha(fecha);
    }

    @GetMapping("/registros/porcentajes")
    public Map<String, Integer> porcentajes(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate desde,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate hasta) {
        Map<LocalDate, Integer> map = registroService.getPorcentajesEntre(desde, hasta);
        return map.entrySet().stream()
            .collect(java.util.stream.Collectors.toMap(
                e -> e.getKey().toString(),
                Map.Entry::getValue,
                (a, b) -> a,
                java.util.LinkedHashMap::new));
    }

    @GetMapping("/resumen")
    public HabitoResumenResponse resumen(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fecha) {
        LocalDate hoy = fecha != null ? fecha : LocalDate.now();
        return registroService.getResumen(hoy);
    }

    @PostMapping("/{id}/toggle")
    public ResponseEntity<Void> toggle(
            @PathVariable Long id,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fecha) {
        registroService.toggle(id, fecha);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/completar-todo")
    public ResponseEntity<Void> completarTodo(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fecha) {
        LocalDate f = fecha != null ? fecha : LocalDate.now();
        registroService.completarTodos(f);
        return ResponseEntity.noContent().build();
    }
}
