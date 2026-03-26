package com.planificador.service;

import com.planificador.dto.TransferenciaRequest;
import com.planificador.dto.TransferenciaResponse;
import com.planificador.model.Cuenta;
import com.planificador.model.Transferencia;
import com.planificador.repository.TransferenciaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class TransferenciaService {

    private final TransferenciaRepository transferenciaRepository;
    private final CuentaService cuentaService;

    public TransferenciaService(TransferenciaRepository transferenciaRepository,
                                CuentaService cuentaService) {
        this.transferenciaRepository = transferenciaRepository;
        this.cuentaService = cuentaService;
    }

    private TransferenciaResponse toResponse(Transferencia t) {
        TransferenciaResponse r = new TransferenciaResponse();
        r.setId(t.getId());
        r.setCuentaOrigenId(t.getCuentaOrigen().getId());
        r.setCuentaOrigenNombre(t.getCuentaOrigen().getNombre());
        r.setCuentaDestinoId(t.getCuentaDestino().getId());
        r.setCuentaDestinoNombre(t.getCuentaDestino().getNombre());
        r.setMonto(t.getMonto());
        r.setFecha(t.getFecha());
        r.setNotas(t.getNotas());
        r.setCreatedAt(t.getCreatedAt());
        return r;
    }

    public List<TransferenciaResponse> findAll() {
        return transferenciaRepository.findAll().stream()
            .sorted((a, b) -> b.getFecha().compareTo(a.getFecha()))
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    public List<TransferenciaResponse> findByFechaBetween(LocalDate desde, LocalDate hasta) {
        return transferenciaRepository.findByFechaBetweenOrderByFechaDesc(desde, hasta)
            .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public TransferenciaResponse findById(Long id) {
        Transferencia t = transferenciaRepository.findById(id).orElse(null);
        return t != null ? toResponse(t) : null;
    }

    @Transactional
    public TransferenciaResponse create(TransferenciaRequest request) {
        if (request == null || request.getCuentaOrigenId() == null || request.getCuentaDestinoId() == null
            || request.getMonto() == null || request.getFecha() == null)
            return null;
        if (request.getCuentaOrigenId().equals(request.getCuentaDestinoId()))
            return null;

        Cuenta origen = cuentaService.findById(request.getCuentaOrigenId());
        Cuenta destino = cuentaService.findById(request.getCuentaDestinoId());
        if (origen == null || destino == null) return null;

        Transferencia t = new Transferencia();
        t.setCuentaOrigen(origen);
        t.setCuentaDestino(destino);
        t.setMonto(request.getMonto());
        t.setFecha(request.getFecha());
        t.setNotas(request.getNotas());

        Transferencia saved = transferenciaRepository.save(t);

        cuentaService.actualizarSaldo(origen.getId(), request.getMonto().negate());
        cuentaService.actualizarSaldo(destino.getId(), request.getMonto());

        return toResponse(saved);
    }

    @Transactional
    public boolean delete(Long id) {
        Transferencia t = transferenciaRepository.findById(id).orElse(null);
        if (t == null) return false;
        cuentaService.actualizarSaldo(t.getCuentaOrigen().getId(), t.getMonto());
        cuentaService.actualizarSaldo(t.getCuentaDestino().getId(), t.getMonto().negate());
        transferenciaRepository.deleteById(id);
        return true;
    }
}
