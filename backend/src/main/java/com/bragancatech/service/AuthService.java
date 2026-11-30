package com.bragancatech.service;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Locale;

import com.bragancatech.dto.AuthDtos.AdminResponse;
import com.bragancatech.dto.AuthDtos.AuthResponse;
import com.bragancatech.dto.AuthDtos.LoginRequest;
import com.bragancatech.entity.User;
import com.bragancatech.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
    private static final Duration TOKEN_LIFETIME = Duration.ofMinutes(30);

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final JwtEncoder jwtEncoder;
    private final String issuer;

    public AuthService(
            AuthenticationManager authenticationManager,
            UserRepository userRepository,
            JwtEncoder jwtEncoder,
            @Value("${app.security.jwt.issuer}") String issuer) {
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.jwtEncoder = jwtEncoder;
        this.issuer = issuer;
    }

    @Transactional(readOnly = true)
    public AuthSession login(LoginRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (request.password().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new org.springframework.security.authentication.BadCredentialsException("Invalid credentials");
        }

        var authentication = authenticationManager.authenticate(
                UsernamePasswordAuthenticationToken.unauthenticated(email, request.password()));
        User user = userRepository.findByEmailIgnoreCase(authentication.getName())
                .filter(account -> account.isActive() && "ADMIN".equals(account.getRole()))
                .orElseThrow(() -> new org.springframework.security.authentication.BadCredentialsException(
                        "Invalid credentials"));

        return createSession(user);
    }

    @Transactional(readOnly = true)
    public AuthSession refresh(String email) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .filter(account -> account.isActive() && "ADMIN".equals(account.getRole()))
                .orElseThrow(() -> new org.springframework.security.authentication.BadCredentialsException(
                        "Invalid credentials"));
        return createSession(user);
    }

    private AuthSession createSession(User user) {
        Instant issuedAt = Instant.now();
        Instant expiresAt = issuedAt.plus(TOKEN_LIFETIME);
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer(issuer)
                .subject(user.getEmail())
                .issuedAt(issuedAt)
                .expiresAt(expiresAt)
                .claim("name", user.getName())
                .claim("roles", List.of("ADMIN"))
                .build();
        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        String token = jwtEncoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
        AdminResponse admin = new AdminResponse(user.getEmail(), user.getName(), user.getRole());
        return new AuthSession(token, new AuthResponse(admin, expiresAt), expiresAt);
    }

    public record AuthSession(String token, AuthResponse response, Instant expiresAt) {}
}
