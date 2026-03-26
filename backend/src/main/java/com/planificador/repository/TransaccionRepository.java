package com.planificador.repository;

import com.planificador.model.Transaccion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface TransaccionRepository extends JpaRepository<Transaccion, Long> {

    List<Transaccion> findByCuentaIdOrderByFechaDesc(Long cuentaId);

    List<Transaccion> findByFechaBetweenOrderByFechaDesc(LocalDate desde, LocalDate hasta);
}
