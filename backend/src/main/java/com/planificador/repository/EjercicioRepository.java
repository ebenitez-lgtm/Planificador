package com.planificador.repository;

import com.planificador.model.Ejercicio;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EjercicioRepository extends JpaRepository<Ejercicio, Long> {

    List<Ejercicio> findByGrupoMuscularIdOrderByNombreAsc(Long grupoMuscularId);

    long countByGrupoMuscularId(Long grupoMuscularId);
}
