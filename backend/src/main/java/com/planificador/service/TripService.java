package com.planificador.service;

import com.planificador.dto.TripSummaryResponse;
import com.planificador.model.Trip;
import com.planificador.repository.TripRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class TripService {

    private final TripRepository tripRepository;

    public TripService(TripRepository tripRepository) {
        this.tripRepository = tripRepository;
    }

    public List<Trip> findAll() {
        return tripRepository.findAll();
    }

    public List<Trip> findByEstado(String estado) {
        if (estado == null || estado.isBlank()) {
            return tripRepository.findAll();
        }
        return tripRepository.findByEstadoOrderByFechaInicioDesc(estado);
    }

    public Trip findById(Long id) {
        return tripRepository.findById(id).orElse(null);
    }

    public Trip create(String titulo, String destino, String pais, String ciudad, String estado,
                       java.time.LocalDate fechaInicio, java.time.LocalDate fechaFin,
                       String imageUrl, String notas) {
        Trip t = new Trip();
        t.setTitulo(titulo != null ? titulo : "");
        t.setDestino(destino);
        t.setPais(pais);
        t.setCiudad(ciudad);
        t.setEstado(estado != null ? estado : "Preparando");
        t.setFechaInicio(fechaInicio);
        t.setFechaFin(fechaFin);
        t.setImageUrl(imageUrl);
        t.setNotas(notas);
        return tripRepository.save(t);
    }

    public Trip update(Long id, String titulo, String destino, String pais, String ciudad, String estado,
                       java.time.LocalDate fechaInicio, java.time.LocalDate fechaFin,
                       String imageUrl, String notas) {
        Trip t = tripRepository.findById(id).orElse(null);
        if (t == null) return null;
        if (titulo != null) t.setTitulo(titulo);
        if (destino != null) t.setDestino(destino);
        if (pais != null) t.setPais(pais);
        if (ciudad != null) t.setCiudad(ciudad);
        if (estado != null) t.setEstado(estado);
        if (fechaInicio != null) t.setFechaInicio(fechaInicio);
        if (fechaFin != null) t.setFechaFin(fechaFin);
        if (imageUrl != null) t.setImageUrl(imageUrl);
        if (notas != null) t.setNotas(notas);
        return tripRepository.save(t);
    }

    public boolean delete(Long id) {
        if (!tripRepository.existsById(id)) return false;
        tripRepository.deleteById(id);
        return true;
    }

    public TripSummaryResponse getSummary() {
        List<Trip> visitados = tripRepository.findAll().stream()
            .filter(t -> "Visitado".equals(t.getEstado()))
            .collect(Collectors.toList());
        long viajes = visitados.size();
        long paises = visitados.stream()
            .map(Trip::getPais)
            .filter(p -> p != null && !p.isBlank())
            .distinct()
            .count();
        long ciudades = visitados.stream()
            .map(t -> t.getCiudad() != null ? t.getCiudad() : t.getDestino())
            .filter(c -> c != null && !c.isBlank())
            .distinct()
            .count();
        return new TripSummaryResponse(viajes, paises, ciudades);
    }
}
