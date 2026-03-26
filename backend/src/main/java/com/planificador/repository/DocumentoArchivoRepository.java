package com.planificador.repository;

import com.planificador.model.DocumentoArchivo;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DocumentoArchivoRepository extends JpaRepository<DocumentoArchivo, Long> {
    List<DocumentoArchivo> findByModuloOrderByCreatedAtDesc(String modulo);
}
