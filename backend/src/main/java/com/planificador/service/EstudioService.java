package com.planificador.service;

import com.planificador.model.Estudio;
import com.planificador.repository.EstudioRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class EstudioService {

    private final EstudioRepository estudioRepository;

    public EstudioService(EstudioRepository estudioRepository) {
        this.estudioRepository = estudioRepository;
    }

    public List<Estudio> findAll() {
        return estudioRepository.findAllByOrderByFechaDesc();
    }

    public Estudio findById(Long id) {
        return estudioRepository.findById(id).orElse(null);
    }

    public Estudio create(String materia, String tema, String fecha, String horaInicio, Integer duracionMinutos, String notas) {
        Estudio e = new Estudio();
        e.setMateria(materia != null ? materia : "");
        e.setTema(tema);
        e.setFecha(fecha != null ? fecha : "");
        e.setHoraInicio(horaInicio);
        e.setDuracionMinutos(duracionMinutos);
        e.setNotas(notas);
        return estudioRepository.save(e);
    }

    public Estudio update(Long id, String materia, String tema, String fecha, String horaInicio, Integer duracionMinutos, String notas) {
        Estudio e = estudioRepository.findById(id).orElse(null);
        if (e == null) return null;
        if (materia != null) e.setMateria(materia);
        if (tema != null) e.setTema(tema);
        if (fecha != null) e.setFecha(fecha);
        if (horaInicio != null) e.setHoraInicio(horaInicio);
        if (duracionMinutos != null) e.setDuracionMinutos(duracionMinutos);
        if (notas != null) e.setNotas(notas);
        return estudioRepository.save(e);
    }

    public boolean delete(Long id) {
        if (!estudioRepository.existsById(id)) return false;
        estudioRepository.deleteById(id);
        return true;
    }
}
