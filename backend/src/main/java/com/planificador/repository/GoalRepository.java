package com.planificador.repository;

import com.planificador.model.Goal;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface GoalRepository extends JpaRepository<Goal, Long> {

    List<Goal> findAllByOrderByCreatedAtDesc();
}
