package com.planificador.service;

import com.planificador.dto.TransaccionRequest;
import com.planificador.dto.TransaccionResponse;
import com.planificador.model.CategoriaFinanza;
import com.planificador.model.Cuenta;
import com.planificador.model.Transaccion;
import com.planificador.repository.TransaccionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class TransaccionService {

    private final TransaccionRepository transaccionRepository;
    private final CuentaService cuentaService;
    private final CategoriaFinanzaService categoriaService;

    public TransaccionService(TransaccionRepository transaccionRepository,
                              CuentaService cuentaService,
                              CategoriaFinanzaService categoriaService) {
        this.transaccionRepository = transaccionRepository;
        this.cuentaService = cuentaService;
        this.categoriaService = categoriaService;
    }

    private TransaccionResponse toResponse(Transaccion t) {
        TransaccionResponse r = new TransaccionResponse();
        r.setId(t.getId());
        r.setCuentaId(t.getCuenta().getId());
        r.setCuentaNombre(t.getCuenta().getNombre());
        if (t.getCategoria() != null) {
            r.setCategoriaId(t.getCategoria().getId());
            r.setCategoriaNombre(t.getCategoria().getNombre());
        }
        r.setMonto(t.getMonto());
        r.setFecha(t.getFecha());
        r.setDescripcion(t.getDescripcion());
        r.setTipo(t.getTipo());
        r.setCreatedAt(t.getCreatedAt());
        return r;
    }

    public List<TransaccionResponse> findAll() {
        return transaccionRepository.findAll().stream()
            .sorted((a, b) -> b.getFecha().compareTo(a.getFecha()))
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    public List<TransaccionResponse> findByCuentaId(Long cuentaId) {
        return transaccionRepository.findByCuentaIdOrderByFechaDesc(cuentaId)
            .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public List<TransaccionResponse> findByFechaBetween(LocalDate desde, LocalDate hasta) {
        return transaccionRepository.findByFechaBetweenOrderByFechaDesc(desde, hasta)
            .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public TransaccionResponse findById(Long id) {
        Transaccion t = transaccionRepository.findById(id).orElse(null);
        return t != null ? toResponse(t) : null;
    }

    @Transactional
    public TransaccionResponse create(TransaccionRequest request) {
        if (request == null || request.getCuentaId() == null || request.getMonto() == null || request.getFecha() == null)
            return null;
        Cuenta cuenta = cuentaService.findById(request.getCuentaId());
        if (cuenta == null) return null;

        Transaccion t = new Transaccion();
        t.setCuenta(cuenta);
        t.setMonto(request.getMonto());
        t.setFecha(request.getFecha());
        t.setDescripcion(request.getDescripcion());
        t.setTipo(request.getTipo() != null ? request.getTipo() : "gasto");

        if (request.getCategoriaId() != null) {
            CategoriaFinanza cat = categoriaService.findById(request.getCategoriaId());
            if (cat != null) t.setCategoria(cat);
        }

        Transaccion saved = transaccionRepository.save(t);

        BigDecimal delta = "ingreso".equalsIgnoreCase(t.getTipo()) ? t.getMonto() : t.getMonto().negate();
        cuentaService.actualizarSaldo(cuenta.getId(), delta);

        return toResponse(saved);
    }

    @Transactional
    public TransaccionResponse update(Long id, TransaccionRequest request) {
        Transaccion t = transaccionRepository.findById(id).orElse(null);
        if (t == null || request == null) return null;

        BigDecimal oldDelta = "ingreso".equalsIgnoreCase(t.getTipo()) ? t.getMonto() : t.getMonto().negate();
        cuentaService.actualizarSaldo(t.getCuenta().getId(), oldDelta.negate());

        if (request.getCuentaId() != null) {
            Cuenta cuenta = cuentaService.findById(request.getCuentaId());
            if (cuenta != null) t.setCuenta(cuenta);
        }
        if (request.getMonto() != null) t.setMonto(request.getMonto());
        if (request.getFecha() != null) t.setFecha(request.getFecha());
        if (request.getDescripcion() != null) t.setDescripcion(request.getDescripcion());
        if (request.getTipo() != null) t.setTipo(request.getTipo());
        if (request.getCategoriaId() != null) {
            CategoriaFinanza cat = categoriaService.findById(request.getCategoriaId());
            t.setCategoria(cat);
        } else {
            t.setCategoria(null);
        }

        Transaccion saved = transaccionRepository.save(t);
        BigDecimal newDelta = "ingreso".equalsIgnoreCase(t.getTipo()) ? t.getMonto() : t.getMonto().negate();
        cuentaService.actualizarSaldo(t.getCuenta().getId(), newDelta);

        return toResponse(saved);
    }

    @Transactional
    public boolean delete(Long id) {
        Transaccion t = transaccionRepository.findById(id).orElse(null);
        if (t == null) return false;
        BigDecimal delta = "ingreso".equalsIgnoreCase(t.getTipo()) ? t.getMonto().negate() : t.getMonto();
        cuentaService.actualizarSaldo(t.getCuenta().getId(), delta);
        transaccionRepository.deleteById(id);
        return true;
    }
}
