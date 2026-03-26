package com.planificador.controller;

import com.planificador.dto.ProjectRequest;
import com.planificador.model.Project;
import com.planificador.service.ProjectService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/proyectos")
public class ProjectController {

    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    @GetMapping
    public List<Project> list() {
        return projectService.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Project> get(@PathVariable Long id) {
        Project p = projectService.findById(id);
        return p != null ? ResponseEntity.ok(p) : ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<Project> create(@RequestBody ProjectRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        Project p = projectService.create(request.getName(), request.getDescription());
        return ResponseEntity.status(201).body(p);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Project> update(@PathVariable Long id, @RequestBody ProjectRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        Project p = projectService.update(id, request.getName(), request.getDescription());
        return p != null ? ResponseEntity.ok(p) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        return projectService.delete(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
