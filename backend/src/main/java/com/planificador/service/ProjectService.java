package com.planificador.service;

import com.planificador.model.Project;
import com.planificador.repository.ProjectRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;

    public ProjectService(ProjectRepository projectRepository) {
        this.projectRepository = projectRepository;
    }

    public List<Project> findAll() {
        return projectRepository.findAllByOrderByCreatedAtDesc();
    }

    public Project findById(Long id) {
        return projectRepository.findById(id).orElse(null);
    }

    public Project create(String name, String description) {
        Project p = new Project();
        p.setName(name != null ? name : "");
        p.setDescription(description != null ? description : "");
        return projectRepository.save(p);
    }

    public Project update(Long id, String name, String description) {
        Project p = projectRepository.findById(id).orElse(null);
        if (p == null) return null;
        if (name != null) p.setName(name);
        if (description != null) p.setDescription(description);
        return projectRepository.save(p);
    }

    public boolean delete(Long id) {
        if (!projectRepository.existsById(id)) return false;
        projectRepository.deleteById(id);
        return true;
    }
}
