package com.planificador.service;

import com.planificador.model.User;
import com.planificador.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class AuthService {

    private final UserRepository userRepository;

    public AuthService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public Optional<User> login(String emailInput, String password) {
        if (emailInput == null || password == null) return Optional.empty();
        String email = emailInput.trim().toLowerCase();
        if (email.isEmpty()) return Optional.empty();
        return userRepository.findByEmail(email)
            .filter(u -> u.getPassword().equals(password));
    }

    public Optional<User> register(String nombreInput, String apellidoInput, String emailInput, String password, Integer edad) {
        if (nombreInput == null || apellidoInput == null || emailInput == null || password == null || edad == null) {
            return Optional.empty();
        }
        String nombre = nombreInput.trim();
        String apellido = apellidoInput.trim();
        String email = emailInput.trim().toLowerCase();
        if (nombre.isEmpty() || apellido.isEmpty() || email.isEmpty() || password.isEmpty()) {
            return Optional.empty();
        }
        if (!email.contains("@") || email.startsWith("@") || email.endsWith("@")) return Optional.empty();
        if (edad < 1 || edad > 120) return Optional.empty();
        if (userRepository.existsByEmail(email)) return Optional.empty();
        User user = new User(nombre, apellido, email, password, edad);
        return Optional.of(userRepository.save(user));
    }
}
