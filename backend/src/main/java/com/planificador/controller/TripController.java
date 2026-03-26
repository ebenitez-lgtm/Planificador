package com.planificador.controller;

import com.planificador.dto.TripRequest;
import com.planificador.dto.TripSummaryResponse;
import com.planificador.model.Trip;
import com.planificador.service.TripService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/viajes")
public class TripController {

    private final TripService tripService;

    public TripController(TripService tripService) {
        this.tripService = tripService;
    }

    @GetMapping
    public List<Trip> list(@RequestParam(required = false) String estado) {
        return tripService.findByEstado(estado);
    }

    @GetMapping("/resumen")
    public TripSummaryResponse resumen() {
        return tripService.getSummary();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Trip> get(@PathVariable Long id) {
        Trip t = tripService.findById(id);
        return t != null ? ResponseEntity.ok(t) : ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<Trip> create(@RequestBody TripRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        Trip t = tripService.create(
            request.getTitulo(), request.getDestino(), request.getPais(), request.getCiudad(),
            request.getEstado(), request.getFechaInicio(), request.getFechaFin(),
            request.getImageUrl(), request.getNotas());
        return ResponseEntity.status(201).body(t);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Trip> update(@PathVariable Long id, @RequestBody TripRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        Trip t = tripService.update(id,
            request.getTitulo(), request.getDestino(), request.getPais(), request.getCiudad(),
            request.getEstado(), request.getFechaInicio(), request.getFechaFin(),
            request.getImageUrl(), request.getNotas());
        return t != null ? ResponseEntity.ok(t) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        return tripService.delete(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
