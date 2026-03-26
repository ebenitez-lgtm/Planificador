package com.planificador.service;

import com.planificador.model.Goal;
import com.planificador.repository.GoalRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class GoalService {

    private final GoalRepository goalRepository;

    public GoalService(GoalRepository goalRepository) {
        this.goalRepository = goalRepository;
    }

    public List<Goal> findAll() {
        return goalRepository.findAllByOrderByCreatedAtDesc();
    }

    public Goal findById(Long id) {
        return goalRepository.findById(id).orElse(null);
    }

    public Goal create(String title, String description, String status, String area, Integer progress, LocalDate startDate, LocalDate targetDate) {
        Goal g = new Goal();
        g.setTitle(title != null ? title : "");
        g.setDescription(description != null ? description : "");
        g.setStatus(status != null ? status : "PENDIENTE");
        g.setArea(area);
        g.setProgress(progress != null ? progress : 0);
        g.setStartDate(startDate);
        g.setTargetDate(targetDate);
        return goalRepository.save(g);
    }

    public Goal update(Long id, String title, String description, String status, String area, Integer progress, LocalDate startDate, LocalDate targetDate) {
        Goal g = goalRepository.findById(id).orElse(null);
        if (g == null) return null;
        if (title != null) g.setTitle(title);
        if (description != null) g.setDescription(description);
        if (status != null) g.setStatus(status);
        if (area != null) g.setArea(area);
        if (progress != null) g.setProgress(progress);
        if (startDate != null) g.setStartDate(startDate);
        if (targetDate != null) g.setTargetDate(targetDate);
        return goalRepository.save(g);
    }

    public boolean delete(Long id) {
        if (!goalRepository.existsById(id)) return false;
        goalRepository.deleteById(id);
        return true;
    }
}
