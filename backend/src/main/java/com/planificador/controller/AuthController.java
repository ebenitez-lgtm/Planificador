package com.planificador.controller;

import com.planificador.dto.LoginRequest;
import com.planificador.dto.LoginResponse;
import com.planificador.dto.RegisterRequest;
import com.planificador.model.User;
import com.planificador.service.AuthService;
import com.planificador.service.AuthSessionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Endpoints de autenticación. El primero que usa el front es login.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final AuthSessionService authSessionService;

    public AuthController(AuthService authService, AuthSessionService authSessionService) {
        this.authService = authService;
        this.authSessionService = authSessionService;
    }

    private String getNombreCompleto(User user) {
        String nombre = user.getNombre() == null ? "" : user.getNombre().trim();
        String apellido = user.getApellido() == null ? "" : user.getApellido().trim();
        String full = (nombre + " " + apellido).trim();
        return full.isEmpty() ? user.getEmail() : full;
    }

    /**
     * POST /api/auth/login
     * Body JSON: { "email": "...", "password": "..." }
     * Si es correcto: 200 y { ok, email, token, message }
     * Si falla: 401 Unauthorized
     */
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@RequestBody LoginRequest request) {
        if (request == null || request.getEmail() == null || request.getPassword() == null) {
            return ResponseEntity.badRequest().build();
        }

        var userOpt = authService.login(request.getEmail(), request.getPassword());
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(401).body(
                new LoginResponse(false, null, null, "Email o contraseña incorrectos")
            );
        }

        User user = userOpt.get();
        String token = authSessionService.createSession(user.getId());
        return ResponseEntity.ok(
            new LoginResponse(true, user.getEmail(), getNombreCompleto(user), token, "Login correcto")
        );
    }

    /**
     * POST /api/auth/register
     * Body: { "email": "...", "password": "..." }
     */
    @PostMapping("/register")
    public ResponseEntity<LoginResponse> register(@RequestBody RegisterRequest request) {
        if (request == null
            || request.getNombre() == null
            || request.getApellido() == null
            || request.getEmail() == null
            || request.getPassword() == null
            || request.getEdad() == null) {
            return ResponseEntity.badRequest().build();
        }
        var userOpt = authService.register(
            request.getNombre(),
            request.getApellido(),
            request.getEmail(),
            request.getPassword(),
            request.getEdad()
        );
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(409).body(
                new LoginResponse(false, null, null, null, "No se pudo registrar. Revisá los datos o si ya existe.")
            );
        }
        User user = userOpt.get();
        String token = authSessionService.createSession(user.getId());
        return ResponseEntity.status(201).body(
            new LoginResponse(true, user.getEmail(), getNombreCompleto(user), token, "Usuario creado")
        );
    }
}
