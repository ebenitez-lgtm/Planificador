package com.planificador.service;

import com.planificador.model.Materia;
import com.planificador.repository.MateriaRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MateriaService {

    private final MateriaRepository materiaRepository;

    public MateriaService(MateriaRepository materiaRepository) {
        this.materiaRepository = materiaRepository;
    }

    public List<Materia> findAll() {
        return materiaRepository.findAll();
    }

    public Materia findById(Long id) {
        return materiaRepository.findById(id).orElse(null);
    }

    public Materia create(String nombre, String profesor, String link, String color) {
        Materia m = new Materia();
        m.setNombre(nombre != null ? nombre : "");
        m.setProfesor(profesor);
        m.setLink(link);
        m.setColor(color);
        return materiaRepository.save(m);
    }

    public Materia update(Long id, String nombre, String profesor, String link, String color) {
        Materia m = materiaRepository.findById(id).orElse(null);
        if (m == null) return null;
        if (nombre != null) m.setNombre(nombre);
        if (profesor != null) m.setProfesor(profesor);
        if (link != null) m.setLink(link);
        if (color != null) m.setColor(color);
        return materiaRepository.save(m);
    }

    public boolean delete(Long id) {
        if (!materiaRepository.existsById(id)) return false;
        materiaRepository.deleteById(id);
        return true;
    }
}
