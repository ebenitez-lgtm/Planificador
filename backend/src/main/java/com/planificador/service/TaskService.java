package com.planificador.service;

import com.planificador.model.Task;
import com.planificador.repository.TaskRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class TaskService {

    private final TaskRepository taskRepository;

    public TaskService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    public List<Task> findAll() {
        return taskRepository.findAllByOrderByCreatedAtDesc();
    }

    public List<Task> findByProjectId(Long projectId) {
        return taskRepository.findByProjectIdOrderByCreatedAtDesc(projectId);
    }

    public Task findById(Long id) {
        return taskRepository.findById(id).orElse(null);
    }

    public Task create(Long projectId, String title, String description, String tipo, String estado, String prioridad, LocalDate fechaLimite, String plataforma, String cliente, String campania, String materia) {
        Task t = new Task();
        t.setProjectId(projectId);
        t.setTitle(title != null ? title : "");
        t.setDescription(description != null ? description : "");
        t.setTipo(tipo);
        t.setEstado(estado);
        t.setPrioridad(prioridad);
        t.setFechaLimite(fechaLimite);
        t.setPlataforma(plataforma);
        t.setCliente(cliente);
        t.setCampania(campania);
        t.setMateria(materia);
        return taskRepository.save(t);
    }

    public Task update(Long id, Long projectId, String title, String description, Boolean completed, String tipo, String estado, String prioridad, LocalDate fechaLimite, String plataforma, String cliente, String campania, String materia) {
        Task t = taskRepository.findById(id).orElse(null);
        if (t == null) return null;
        if (projectId != null) t.setProjectId(projectId);
        if (title != null) t.setTitle(title);
        if (description != null) t.setDescription(description);
        if (completed != null) t.setCompleted(completed);
        if (tipo != null) t.setTipo(tipo);
        if (estado != null) t.setEstado(estado);
        if (prioridad != null) t.setPrioridad(prioridad);
        if (fechaLimite != null) t.setFechaLimite(fechaLimite);
        if (plataforma != null) t.setPlataforma(plataforma);
        if (cliente != null) t.setCliente(cliente);
        if (campania != null) t.setCampania(campania);
        if (materia != null) t.setMateria(materia);
        return taskRepository.save(t);
    }

    public Task setCompleted(Long id, boolean completed) {
        Task t = taskRepository.findById(id).orElse(null);
        if (t == null) return null;
        t.setCompleted(completed);
        return taskRepository.save(t);
    }

    public boolean delete(Long id) {
        if (!taskRepository.existsById(id)) return false;
        taskRepository.deleteById(id);
        return true;
    }
}
