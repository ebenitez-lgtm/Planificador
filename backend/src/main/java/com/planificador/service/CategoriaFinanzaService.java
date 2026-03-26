package com.planificador.service;

import com.planificador.model.CategoriaFinanza;
import com.planificador.repository.CategoriaFinanzaRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CategoriaFinanzaService {

    private final CategoriaFinanzaRepository categoriaRepository;

    public CategoriaFinanzaService(CategoriaFinanzaRepository categoriaRepository) {
        this.categoriaRepository = categoriaRepository;
    }

    public List<CategoriaFinanza> findAll() {
        return categoriaRepository.findAll();
    }

    public CategoriaFinanza findById(Long id) {
        return categoriaRepository.findById(id).orElse(null);
    }

    public CategoriaFinanza create(String nombre, String color) {
        CategoriaFinanza c = new CategoriaFinanza();
        c.setNombre(nombre != null ? nombre : "");
        c.setColor(color);
        return categoriaRepository.save(c);
    }

    public CategoriaFinanza update(Long id, String nombre, String color) {
        CategoriaFinanza c = categoriaRepository.findById(id).orElse(null);
        if (c == null) return null;
        if (nombre != null) c.setNombre(nombre);
        if (color != null) c.setColor(color);
        return categoriaRepository.save(c);
    }

    public boolean delete(Long id) {
        if (!categoriaRepository.existsById(id)) return false;
        categoriaRepository.deleteById(id);
        return true;
    }
}
