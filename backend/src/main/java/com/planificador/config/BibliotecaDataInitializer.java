package com.planificador.config;

import com.planificador.repository.GeneroRepository;
import com.planificador.model.Genero;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

@Component
public class BibliotecaDataInitializer implements ApplicationRunner {

    private final GeneroRepository generoRepository;

    public BibliotecaDataInitializer(GeneroRepository generoRepository) {
        this.generoRepository = generoRepository;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (generoRepository.count() > 0) return;
        String[] defaults = {
            "Autoayuda/Desarrollo personal",
            "Fantasía",
            "Romance",
            "Poesía",
            "Biografía",
            "Negocios",
        };
        for (String nombre : defaults) {
            Genero g = new Genero();
            g.setNombre(nombre);
            generoRepository.save(g);
        }
    }
}
