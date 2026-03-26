package com.planificador.repository;

import com.planificador.model.HabitoRegistro;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface HabitoRegistroRepository extends JpaRepository<HabitoRegistro, Long> {

    Optional<HabitoRegistro> findByHabitoIdAndFecha(Long habitoId, LocalDate fecha);

    List<HabitoRegistro> findByFecha(LocalDate fecha);

    List<HabitoRegistro> findByFechaBetweenOrderByFechaDesc(LocalDate desde, LocalDate hasta);

    boolean existsByHabitoIdAndFecha(Long habitoId, LocalDate fecha);
}
