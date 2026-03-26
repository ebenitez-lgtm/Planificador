package com.planificador.config;

import com.planificador.model.GrupoMuscular;
import com.planificador.repository.GrupoMuscularRepository;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

@Component
public class GimnasioDataInitializer implements ApplicationRunner {

    private final GrupoMuscularRepository grupoRepository;

    public GimnasioDataInitializer(GrupoMuscularRepository grupoRepository) {
        this.grupoRepository = grupoRepository;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (grupoRepository.count() > 0) return;
        String[] defaults = { "Hombros", "Core", "Tríceps", "Bíceps", "Pecho", "Espalda", "Piernas" };
        for (String nombre : defaults) {
            GrupoMuscular g = new GrupoMuscular();
            g.setNombre(nombre);
            grupoRepository.save(g);
        }
    }
}
