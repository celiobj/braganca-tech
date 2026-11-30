package com.bragancatech.dto;

import java.time.Instant;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AuthDtos {
    private AuthDtos() {}

    public record LoginRequest(
            @NotBlank @Email @Size(max = 180) String email,
            @NotBlank @Size(max = 72) String password) {}

    public record AdminResponse(String email, String name, String role) {}

    public record AuthResponse(AdminResponse user, Instant expiresAt) {}

    public record CsrfResponse(String token) {}
}
