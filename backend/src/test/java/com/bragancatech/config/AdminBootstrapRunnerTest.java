package com.bragancatech.config;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.bragancatech.entity.User;
import com.bragancatech.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.boot.DefaultApplicationArguments;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

class AdminBootstrapRunnerTest {
    private UserRepository userRepository;
    private BCryptPasswordEncoder passwordEncoder;

    @BeforeEach
    void setUp() {
        userRepository = org.mockito.Mockito.mock(UserRepository.class);
        passwordEncoder = new BCryptPasswordEncoder(4);
    }

    @Test
    void shouldCreateFirstAdministratorWithEncodedPassword() throws Exception {
        when(userRepository.existsByRoleAndActiveTrue("ADMIN")).thenReturn(false);
        when(userRepository.existsByEmailIgnoreCase("admin@example.com")).thenReturn(false);
        AdminBootstrapRunner runner = new AdminBootstrapRunner(
                userRepository, passwordEncoder, "Admin", "ADMIN@example.com", "local-test-password");

        runner.run(new DefaultApplicationArguments());

        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());
        User created = userCaptor.getValue();
        assertEquals("admin@example.com", created.getEmail());
        assertEquals("ADMIN", created.getRole());
        assertTrue(created.isActive());
        assertTrue(passwordEncoder.matches("local-test-password", created.getPassword()));
    }

    @Test
    void shouldNotCreateAnotherAdministratorWhenOneIsAlreadyActive() throws Exception {
        when(userRepository.existsByRoleAndActiveTrue("ADMIN")).thenReturn(true);
        AdminBootstrapRunner runner = new AdminBootstrapRunner(
                userRepository, passwordEncoder, "", "", "");

        runner.run(new DefaultApplicationArguments());

        verify(userRepository, never()).save(org.mockito.ArgumentMatchers.any(User.class));
    }
}
