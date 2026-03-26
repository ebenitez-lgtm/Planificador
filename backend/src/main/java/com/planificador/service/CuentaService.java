package com.planificador.service;

import com.planificador.model.Cuenta;
import com.planificador.repository.CuentaRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class CuentaService {

    private final CuentaRepository cuentaRepository;

    public CuentaService(CuentaRepository cuentaRepository) {
        this.cuentaRepository = cuentaRepository;
    }

    public List<Cuenta> findAll() {
        return cuentaRepository.findAll();
    }

    public Cuenta findById(Long id) {
        return cuentaRepository.findById(id).orElse(null);
    }

    public Cuenta create(String nombre, String tipo, BigDecimal saldo, String color) {
        Cuenta c = new Cuenta();
        c.setNombre(nombre != null ? nombre : "");
        c.setTipo(tipo);
        c.setSaldo(saldo != null ? saldo : BigDecimal.ZERO);
        c.setColor(color);
        return cuentaRepository.save(c);
    }

    public Cuenta update(Long id, String nombre, String tipo, BigDecimal saldo, String color) {
        Cuenta c = cuentaRepository.findById(id).orElse(null);
        if (c == null) return null;
        if (nombre != null) c.setNombre(nombre);
        if (tipo != null) c.setTipo(tipo);
        if (saldo != null) c.setSaldo(saldo);
        if (color != null) c.setColor(color);
        return cuentaRepository.save(c);
    }

    public void actualizarSaldo(Long cuentaId, BigDecimal delta) {
        Cuenta c = cuentaRepository.findById(cuentaId).orElse(null);
        if (c != null) {
            c.setSaldo(c.getSaldo().add(delta));
            cuentaRepository.save(c);
        }
    }

    public boolean delete(Long id) {
        if (!cuentaRepository.existsById(id)) return false;
        cuentaRepository.deleteById(id);
        return true;
    }
}
