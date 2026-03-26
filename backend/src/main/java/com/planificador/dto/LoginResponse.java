package com.planificador.dto;

/**
 * Respuesta cuando el login es correcto.
 * No devolvemos la contraseña. Más adelante aquí irá un token JWT.
 */
public class LoginResponse {

    private boolean ok;
    private String email;
    private String nombreCompleto;
    private String token;
    private String message;

    public LoginResponse(boolean ok, String email, String token, String message) {
        this(ok, email, null, token, message);
    }

    public LoginResponse(boolean ok, String email, String nombreCompleto, String token, String message) {
        this.ok = ok;
        this.email = email;
        this.nombreCompleto = nombreCompleto;
        this.token = token;
        this.message = message;
    }

    public boolean isOk() {
        return ok;
    }

    public String getEmail() {
        return email;
    }

    public String getToken() {
        return token;
    }

    public String getNombreCompleto() {
        return nombreCompleto;
    }

    public String getMessage() {
        return message;
    }
}
