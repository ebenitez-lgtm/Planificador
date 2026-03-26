package com.planificador.controller;

import com.planificador.dto.GoalRequest;
import com.planificador.model.Goal;
import com.planificador.service.GoalService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/objetivos")
public class GoalController {

    private final GoalService goalService;

    public GoalController(GoalService goalService) {
        this.goalService = goalService;
    }

    @GetMapping
    public List<Goal> list() {
        return goalService.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Goal> get(@PathVariable Long id) {
        Goal g = goalService.findById(id);
        return g != null ? ResponseEntity.ok(g) : ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<Goal> create(@RequestBody GoalRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        Goal g = goalService.create(request.getTitle(), request.getDescription(), request.getStatus(),
            request.getArea(), request.getProgress(), request.getStartDate(), request.getTargetDate());
        return ResponseEntity.status(201).body(g);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Goal> update(@PathVariable Long id, @RequestBody GoalRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        Goal g = goalService.update(id, request.getTitle(), request.getDescription(), request.getStatus(),
            request.getArea(), request.getProgress(), request.getStartDate(), request.getTargetDate());
        return g != null ? ResponseEntity.ok(g) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        return goalService.delete(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
