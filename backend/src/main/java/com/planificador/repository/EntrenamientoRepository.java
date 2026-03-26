package com.planificador.repository;

import com.planificador.model.Entrenamiento;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EntrenamientoRepository extends JpaRepository<Entrenamiento, Long> {

    List<Entrenamiento> findAllByOrderByFechaDesc();

    List<Entrenamiento> findByFecha(String fecha);
}
