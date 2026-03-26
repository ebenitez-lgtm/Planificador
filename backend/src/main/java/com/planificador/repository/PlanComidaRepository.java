package com.planificador.repository;

import com.planificador.model.PlanComida;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PlanComidaRepository extends JpaRepository<PlanComida, Long> {

    List<PlanComida> findAllByOrderByFechaDesc();
}
