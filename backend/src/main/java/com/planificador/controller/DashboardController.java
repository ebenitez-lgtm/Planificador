package com.planificador.controller;

import com.planificador.service.FinanceService;
import com.planificador.service.GamingService;
import com.planificador.service.GoalService;
import com.planificador.service.NoteService;
import com.planificador.service.ProjectService;
import com.planificador.service.TaskService;
import com.planificador.service.TripService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final NoteService noteService;
    private final ProjectService projectService;
    private final TaskService taskService;
    private final GoalService goalService;
    private final TripService tripService;
    private final FinanceService financeService;
    private final GamingService gamingService;

    public DashboardController(NoteService noteService, ProjectService projectService, TaskService taskService,
                               GoalService goalService, TripService tripService, FinanceService financeService,
                               GamingService gamingService) {
        this.noteService = noteService;
        this.projectService = projectService;
        this.taskService = taskService;
        this.goalService = goalService;
        this.tripService = tripService;
        this.financeService = financeService;
        this.gamingService = gamingService;
    }

    @GetMapping("/resumen")
    public Map<String, Object> resumen(@RequestParam(defaultValue = "2026") int anio,
                                       @RequestParam(defaultValue = "3") int mes) {
        Map<String, Object> resumen = new HashMap<>();
        resumen.put("totalNotas", noteService.findAll().size());
        resumen.put("totalProyectos", projectService.findAll().size());
        resumen.put("totalTareas", taskService.findAll().size());
        resumen.put("tareasPendientes", taskService.findAll().stream().filter(t -> !t.isCompleted()).count());
        resumen.put("totalObjetivos", goalService.findAll().size());
        resumen.put("totalViajes", tripService.findAll().size());
        resumen.put("totalJuegos", gamingService.findAllGames().size());

        Map<String, BigDecimal> finanzas = financeService.getSummary(anio, mes);
        resumen.put("finanzas", finanzas);
        resumen.put("ultimasNotas", noteService.findAll().stream().limit(5).toList());

        return resumen;
    }
}
