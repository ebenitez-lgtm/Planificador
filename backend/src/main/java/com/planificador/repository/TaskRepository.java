package com.planificador.repository;

import com.planificador.model.Task;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findAllByOrderByCreatedAtDesc();

    List<Task> findByProjectIdOrderByCreatedAtDesc(Long projectId);
}
