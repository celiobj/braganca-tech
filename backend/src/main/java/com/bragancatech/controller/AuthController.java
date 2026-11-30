package com.bragancatech.controller;

import com.bragancatech.dto.AuthDtos.*;
import com.bragancatech.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private static final String AUTH_COOKIE = "BT_SESSION";

    private final AuthService authService;
    private final boolean secureCookie;

    public AuthController(
            AuthService authService,
            @Value("${app.security.cookie.secure:false}") boolean secureCookie) {
        this.authService = authService;
        this.secureCookie = secureCookie;
    }

    @GetMapping("/csrf")
    public CsrfResponse csrf(HttpServletRequest request) {
        CsrfToken token = (CsrfToken) request.getAttribute(CsrfToken.class.getName());
        if (token == null) throw new IllegalStateException("CSRF token was not initialized");
        return new CsrfResponse(token.getToken());
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        var session = authService.login(request);
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, authCookie(session.token(), session.expiresAt()).toString())
                .body(session.response());
    }

    @GetMapping("/me")
    public AdminResponse me(@AuthenticationPrincipal Jwt jwt) {
        return adminFromJwt(jwt);
    }

    @PostMapping("/refresh")
    public ResponseEntity<AuthResponse> refresh(@AuthenticationPrincipal Jwt jwt) {
        var session = authService.refresh(jwt.getSubject());
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, authCookie(session.token(), session.expiresAt()).toString())
                .body(session.response());
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout() {
        ResponseCookie expiredCookie = ResponseCookie.from(AUTH_COOKIE, "")
                .httpOnly(true)
                .secure(secureCookie)
                .sameSite("Strict")
                .path("/api")
                .maxAge(0)
                .build();
        return ResponseEntity.noContent()
                .header(HttpHeaders.SET_COOKIE, expiredCookie.toString())
                .build();
    }

    private ResponseCookie authCookie(String token, java.time.Instant expiresAt) {
        long maxAge = Math.max(0, java.time.Duration.between(java.time.Instant.now(), expiresAt).toSeconds());
        return ResponseCookie.from(AUTH_COOKIE, token)
                .httpOnly(true)
                .secure(secureCookie)
                .sameSite("Strict")
                .path("/api")
                .maxAge(maxAge)
                .build();
    }

    private AdminResponse adminFromJwt(Jwt jwt) {
        return new AdminResponse(
                jwt.getSubject(),
                jwt.getClaimAsString("name"),
                "ADMIN");
    }
}
