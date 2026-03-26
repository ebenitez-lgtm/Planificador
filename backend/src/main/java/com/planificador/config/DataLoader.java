package com.planificador.config;

import com.planificador.model.User;
import com.planificador.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataLoader implements CommandLineRunner {

    private final UserRepository userRepository;

    public DataLoader(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public void run(String... args) {
        if (!userRepository.existsByEmail("admin@planificador.local")) {
            User admin = new User("admin@planificador.local", "admin123");
            userRepository.save(admin);
        }
        if (!userRepository.existsByEmail("demo@planificador.local")) {
            User demo = new User("demo@planificador.local", "demo");
            userRepository.save(demo);
        }
    }
}
