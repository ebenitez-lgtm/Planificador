package com.planificador.repository;

import com.planificador.model.Estudio;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EstudioRepository extends JpaRepository<Estudio, Long> {

    List<Estudio> findAllByOrderByFechaDesc();
}
