package com.bragancatech.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import com.bragancatech.dto.AuthDtos.LoginRequest;
import com.bragancatech.entity.User;
import com.bragancatech.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.Mockito;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;

class AuthServiceTest {
    private AuthenticationManager authenticationManager;
    private UserRepository userRepository;
    private JwtEncoder jwtEncoder;
    private AuthService authService;

    @BeforeEach
    void setUp() {
        authenticationManager = Mockito.mock(AuthenticationManager.class);
        userRepository = Mockito.mock(UserRepository.class);
        jwtEncoder = Mockito.mock(JwtEncoder.class);
        authService = new AuthService(authenticationManager, userRepository, jwtEncoder, "braganca-tech");
    }

    @Test
    void shouldIssueAdminJwtForValidCredentials() {
        User admin = new User();
        admin.setName("Admin");
        admin.setEmail("admin@example.com");
        admin.setPassword("$2a$12$hashed");
        admin.setRole("ADMIN");
        admin.setActive(true);

        Authentication authenticated = UsernamePasswordAuthenticationToken.authenticated(
                "admin@example.com", null, List.of(new SimpleGrantedAuthority("ROLE_ADMIN")));
        when(authenticationManager.authenticate(any(Authentication.class))).thenReturn(authenticated);
        when(userRepository.findByEmailIgnoreCase("admin@example.com")).thenReturn(Optional.of(admin));

        Instant issuedAt = Instant.now();
        Jwt encodedJwt = new Jwt(
                "signed-jwt",
                issuedAt,
                issuedAt.plusSeconds(1800),
                Map.of("alg", "HS256"),
                Map.of("sub", "admin@example.com", "iss", "braganca-tech"));
        when(jwtEncoder.encode(any(JwtEncoderParameters.class))).thenReturn(encodedJwt);

        AuthService.AuthSession session = authService.login(
                new LoginRequest(" Admin@Example.com ", "correct-password"));

        assertEquals("signed-jwt", session.token());
        assertEquals("admin@example.com", session.response().user().email());
        assertEquals("ADMIN", session.response().user().role());
        assertEquals(session.expiresAt(), session.response().expiresAt());

        ArgumentCaptor<JwtEncoderParameters> parameters = ArgumentCaptor.forClass(JwtEncoderParameters.class);
        verify(jwtEncoder).encode(parameters.capture());
        var claims = parameters.getValue().getClaims();
        assertEquals("admin@example.com", claims.getSubject());
        assertEquals("braganca-tech", claims.getClaim("iss"));
        assertEquals(List.of("ADMIN"), claims.getClaim("roles"));
        assertEquals(session.expiresAt(), claims.getExpiresAt());
    }

    @Test
    void shouldRejectPasswordsLongerThanBcryptLimitBeforeAuthentication() {
        String oversizedPassword = "a".repeat(73);

        assertThrows(BadCredentialsException.class, () -> authService.login(
                new LoginRequest("admin@example.com", oversizedPassword)));

        verify(authenticationManager, never()).authenticate(any(Authentication.class));
        verify(userRepository, never()).findByEmailIgnoreCase(eq("admin@example.com"));
    }

    @Test
    void shouldRejectAccountsThatAreNotActiveAdministrators() {
        User inactiveAdmin = new User();
        inactiveAdmin.setName("Admin");
        inactiveAdmin.setEmail("admin@example.com");
        inactiveAdmin.setPassword("$2a$12$hashed");
        inactiveAdmin.setRole("ADMIN");
        inactiveAdmin.setActive(false);
        when(authenticationManager.authenticate(any(Authentication.class))).thenReturn(
                UsernamePasswordAuthenticationToken.authenticated(
                        "admin@example.com", null, List.of(new SimpleGrantedAuthority("ROLE_ADMIN"))));
        when(userRepository.findByEmailIgnoreCase("admin@example.com")).thenReturn(Optional.of(inactiveAdmin));

        assertThrows(BadCredentialsException.class, () -> authService.login(
                new LoginRequest("admin@example.com", "correct-password")));

        verify(jwtEncoder, never()).encode(any(JwtEncoderParameters.class));
    }
}
