package com.planificador.service;

import com.planificador.dto.EjercicioRequest;
import com.planificador.dto.EjercicioResponse;
import com.planificador.model.Ejercicio;
import com.planificador.model.GrupoMuscular;
import com.planificador.repository.EjercicioRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class EjercicioService {

    private final EjercicioRepository ejercicioRepository;
    private final GrupoMuscularService grupoService;

    public EjercicioService(EjercicioRepository ejercicioRepository, GrupoMuscularService grupoService) {
        this.ejercicioRepository = ejercicioRepository;
        this.grupoService = grupoService;
    }

    private EjercicioResponse toResponse(Ejercicio e) {
        EjercicioResponse r = new EjercicioResponse();
        r.setId(e.getId());
        r.setNombre(e.getNombre());
        if (e.getGrupoMuscular() != null) {
            r.setGrupoMuscularId(e.getGrupoMuscular().getId());
            r.setGrupoMuscularNombre(e.getGrupoMuscular().getNombre());
        }
        r.setSeries(e.getSeries());
        r.setReps(e.getReps());
        r.setPesoActual(e.getPesoActual());
        r.setCreatedAt(e.getCreatedAt());
        return r;
    }

    public List<EjercicioResponse> findAll() {
        return ejercicioRepository.findAll().stream()
            .sorted((a, b) -> (a.getNombre() != null ? a.getNombre() : "").compareTo(b.getNombre() != null ? b.getNombre() : ""))
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    public List<EjercicioResponse> findByGrupoMuscularId(Long grupoMuscularId) {
        return ejercicioRepository.findByGrupoMuscularIdOrderByNombreAsc(grupoMuscularId).stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    public EjercicioResponse findById(Long id) {
        Ejercicio e = ejercicioRepository.findById(id).orElse(null);
        return e != null ? toResponse(e) : null;
    }

    public EjercicioResponse create(EjercicioRequest req) {
        if (req == null || req.getNombre() == null || req.getNombre().isBlank() || req.getGrupoMuscularId() == null)
            return null;
        GrupoMuscular g = grupoService.findById(req.getGrupoMuscularId());
        if (g == null) return null;
        Ejercicio e = new Ejercicio();
        e.setNombre(req.getNombre().trim());
        e.setGrupoMuscular(g);
        e.setSeries(req.getSeries() != null ? req.getSeries() : 3);
        e.setReps(req.getReps() != null ? req.getReps() : 10);
        e.setPesoActual(req.getPesoActual());
        return toResponse(ejercicioRepository.save(e));
    }

    public EjercicioResponse update(Long id, EjercicioRequest req) {
        Ejercicio e = ejercicioRepository.findById(id).orElse(null);
        if (e == null || req == null) return null;
        if (req.getNombre() != null) e.setNombre(req.getNombre().trim());
        if (req.getGrupoMuscularId() != null) {
            GrupoMuscular g = grupoService.findById(req.getGrupoMuscularId());
            if (g != null) e.setGrupoMuscular(g);
        }
        if (req.getSeries() != null) e.setSeries(req.getSeries());
        if (req.getReps() != null) e.setReps(req.getReps());
        if (req.getPesoActual() != null) e.setPesoActual(req.getPesoActual());
        return toResponse(ejercicioRepository.save(e));
    }

    public boolean delete(Long id) {
        if (!ejercicioRepository.existsById(id)) return false;
        ejercicioRepository.deleteById(id);
        return true;
    }
}
