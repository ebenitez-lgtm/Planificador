package com.planificador.service;

import com.planificador.dto.HabitoRegistroResponse;
import com.planificador.dto.HabitoResumenResponse;
import com.planificador.model.Habito;
import com.planificador.model.HabitoRegistro;
import com.planificador.repository.HabitoRegistroRepository;
import com.planificador.repository.HabitoRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class HabitoRegistroService {

    private final HabitoRegistroRepository registroRepository;
    private final HabitoRepository habitoRepository;

    public HabitoRegistroService(HabitoRegistroRepository registroRepository, HabitoRepository habitoRepository) {
        this.registroRepository = registroRepository;
        this.habitoRepository = habitoRepository;
    }

    public boolean isCompletado(Long habitoId, LocalDate fecha) {
        return registroRepository.existsByHabitoIdAndFecha(habitoId, fecha);
    }

    public Map<Long, Boolean> getCompletadosPorFecha(LocalDate fecha) {
        List<Habito> habitos = habitoRepository.findAll();
        List<HabitoRegistro> registros = registroRepository.findByFecha(fecha);
        Set<Long> completados = registros.stream().map(r -> r.getHabito().getId()).collect(Collectors.toSet());
        Map<Long, Boolean> map = new HashMap<>();
        for (Habito h : habitos) {
            map.put(h.getId(), completados.contains(h.getId()));
        }
        return map;
    }

    public List<HabitoRegistroResponse> getRegistrosEntre(LocalDate desde, LocalDate hasta) {
        return registroRepository.findByFechaBetweenOrderByFechaDesc(desde, hasta).stream()
            .map(r -> new HabitoRegistroResponse(r.getHabito().getId(), r.getFecha()))
            .collect(Collectors.toList());
    }

    public void toggle(Long habitoId, LocalDate fecha) {
        Optional<HabitoRegistro> opt = registroRepository.findByHabitoIdAndFecha(habitoId, fecha);
        if (opt.isPresent()) {
            registroRepository.delete(opt.get());
        } else {
            Habito h = habitoRepository.findById(habitoId).orElse(null);
            if (h != null) {
                HabitoRegistro r = new HabitoRegistro();
                r.setHabito(h);
                r.setFecha(fecha);
                registroRepository.save(r);
            }
        }
    }

    public void completarTodos(LocalDate fecha) {
        List<Habito> habitos = habitoRepository.findAll();
        for (Habito h : habitos) {
            if (!registroRepository.existsByHabitoIdAndFecha(h.getId(), fecha)) {
                HabitoRegistro r = new HabitoRegistro();
                r.setHabito(h);
                r.setFecha(fecha);
                registroRepository.save(r);
            }
        }
    }

    public int getPorcentajeDia(LocalDate fecha) {
        List<Habito> habitos = habitoRepository.findAll();
        if (habitos.isEmpty()) return 0;
        long completados = registroRepository.findByFecha(fecha).size();
        return (int) Math.round(100.0 * completados / habitos.size());
    }

    public Map<LocalDate, Integer> getPorcentajesEntre(LocalDate desde, LocalDate hasta) {
        List<Habito> habitos = habitoRepository.findAll();
        int total = habitos.size();
        if (total == 0) return Collections.emptyMap();

        List<HabitoRegistro> registros = registroRepository.findByFechaBetweenOrderByFechaDesc(desde, hasta);
        Map<LocalDate, Long> countByDate = registros.stream()
            .collect(Collectors.groupingBy(HabitoRegistro::getFecha, Collectors.counting()));

        Map<LocalDate, Integer> result = new LinkedHashMap<>();
        for (LocalDate d = desde; !d.isAfter(hasta); d = d.plusDays(1)) {
            long count = countByDate.getOrDefault(d, 0L);
            result.put(d, (int) Math.round(100.0 * count / total));
        }
        return result;
    }

    public HabitoResumenResponse getResumen(LocalDate hoy) {
        int porcentajeHoy = getPorcentajeDia(hoy);
        List<Habito> habitos = habitoRepository.findAll();

        int streak = 0;
        if (!habitos.isEmpty()) {
            for (LocalDate d = hoy; true; d = d.minusDays(1)) {
                int p = getPorcentajeDia(d);
                if (p < 100) break;
                streak++;
            }
        }

        LocalDate hace30 = hoy.minusDays(30);
        Map<LocalDate, Integer> porcentajes = getPorcentajesEntre(hace30, hoy);
        String mejorSemana = "—";
        String mejorDia = "—";
        int mejora = 0;

        if (!porcentajes.isEmpty()) {
            int maxP = porcentajes.values().stream().max(Integer::compareTo).orElse(0);
            LocalDate mejorFecha = porcentajes.entrySet().stream()
                .filter(e -> e.getValue() == maxP)
                .map(Map.Entry::getKey)
                .findFirst().orElse(null);
            if (mejorFecha != null) {
                mejorDia = mejorFecha.getDayOfWeek().toString().substring(0, 1) +
                    mejorFecha.getDayOfWeek().toString().substring(1).toLowerCase();
            }
            double promUltimos7 = porcentajes.entrySet().stream()
                .filter(e -> !e.getKey().isBefore(hoy.minusDays(7)))
                .mapToInt(Map.Entry::getValue)
                .average()
                .orElse(0);
            double promAnteriores = porcentajes.entrySet().stream()
                .filter(e -> e.getKey().isBefore(hoy.minusDays(7)))
                .mapToInt(Map.Entry::getValue)
                .average()
                .orElse(0);
            if (promAnteriores > 0 && promUltimos7 > 0) {
                mejora = (int) Math.round(100.0 * (promUltimos7 - promAnteriores) / promAnteriores);
            }
        }

        return new HabitoResumenResponse(porcentajeHoy, streak, mejorSemana, mejorDia, mejora);
    }
}
