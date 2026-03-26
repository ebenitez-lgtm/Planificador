package com.planificador.repository;

import com.planificador.model.Libro;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LibroRepository extends JpaRepository<Libro, Long> {

    List<Libro> findByEstadoOrderByTituloAsc(String estado);

    long countByGeneroId(Long generoId);
}
