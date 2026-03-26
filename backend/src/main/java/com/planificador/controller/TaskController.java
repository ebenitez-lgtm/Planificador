package com.planificador.controller;

import com.planificador.dto.TaskRequest;
import com.planificador.model.Task;
import com.planificador.service.TaskService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tareas")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @GetMapping
    public List<Task> list(@RequestParam(required = false) Long proyectoId) {
        if (proyectoId != null) {
            return taskService.findByProjectId(proyectoId);
        }
        return taskService.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Task> get(@PathVariable Long id) {
        Task t = taskService.findById(id);
        return t != null ? ResponseEntity.ok(t) : ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<Task> create(@RequestBody TaskRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        Task t = taskService.create(request.getProjectId(), request.getTitle(), request.getDescription(),
            request.getTipo(), request.getEstado(), request.getPrioridad(), request.getFechaLimite(),
            request.getPlataforma(), request.getCliente(), request.getCampania(), request.getMateria());
        return ResponseEntity.status(201).body(t);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Task> update(@PathVariable Long id, @RequestBody TaskRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        Task t = taskService.update(id, request.getProjectId(), request.getTitle(), request.getDescription(), request.getCompleted(),
            request.getTipo(), request.getEstado(), request.getPrioridad(), request.getFechaLimite(),
            request.getPlataforma(), request.getCliente(), request.getCampania(), request.getMateria());
        return t != null ? ResponseEntity.ok(t) : ResponseEntity.notFound().build();
    }

    @PatchMapping("/{id}/completar")
    public ResponseEntity<Task> setCompleted(@PathVariable Long id, @RequestParam boolean completado) {
        Task t = taskService.setCompleted(id, completado);
        return t != null ? ResponseEntity.ok(t) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        return taskService.delete(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
