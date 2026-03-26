package com.planificador.service;

import com.planificador.model.Evento;
import com.planificador.repository.EventoRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class EventoService {

    private final EventoRepository eventoRepository;

    public EventoService(EventoRepository eventoRepository) {
        this.eventoRepository = eventoRepository;
    }

    public List<Evento> findAll() {
        return eventoRepository.findAllByOrderByFechaAscHoraAsc();
    }

    public Evento findById(Long id) {
        return eventoRepository.findById(id).orElse(null);
    }

    public Evento create(String titulo, String fecha, String hora, String lugar, String notas) {
        Evento e = new Evento();
        e.setTitulo(titulo != null ? titulo : "");
        e.setFecha(fecha != null ? fecha : "");
        e.setHora(hora);
        e.setLugar(lugar != null ? lugar : "");
        e.setNotas(notas != null ? notas : "");
        return eventoRepository.save(e);
    }

    public Evento update(Long id, String titulo, String fecha, String hora, String lugar, String notas) {
        Evento e = eventoRepository.findById(id).orElse(null);
        if (e == null) return null;
        if (titulo != null) e.setTitulo(titulo);
        if (fecha != null) e.setFecha(fecha);
        if (hora != null) e.setHora(hora);
        if (lugar != null) e.setLugar(lugar);
        if (notas != null) e.setNotas(notas);
        return eventoRepository.save(e);
    }

    public boolean delete(Long id) {
        if (!eventoRepository.existsById(id)) return false;
        eventoRepository.deleteById(id);
        return true;
    }
}
