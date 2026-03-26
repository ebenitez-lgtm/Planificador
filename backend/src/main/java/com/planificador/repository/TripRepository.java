package com.planificador.repository;

import com.planificador.model.Trip;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TripRepository extends JpaRepository<Trip, Long> {

    List<Trip> findByEstadoOrderByFechaInicioDesc(String estado);
}
