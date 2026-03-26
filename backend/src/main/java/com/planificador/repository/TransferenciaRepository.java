package com.planificador.repository;

import com.planificador.model.Transferencia;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface TransferenciaRepository extends JpaRepository<Transferencia, Long> {

    List<Transferencia> findByCuentaOrigenIdOrCuentaDestinoIdOrderByFechaDesc(Long cuentaOrigenId, Long cuentaDestinoId);

    List<Transferencia> findByFechaBetweenOrderByFechaDesc(LocalDate desde, LocalDate hasta);
}
