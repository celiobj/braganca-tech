package com.bragancatech.security;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.Duration;
import java.util.concurrent.atomic.AtomicLong;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

class IpRateLimitFilterTest {
    private final AtomicLong ticker = new AtomicLong();
    private final IpRateLimitFilter filter = new IpRateLimitFilter(
            new SecurityErrorResponseWriter(new ObjectMapper().findAndRegisterModules()), ticker::get);

    @Test
    void limitsLoginAttemptsPerIpAndAllowsOtherIps() throws Exception {
        for (int attempt = 0; attempt < 10; attempt++) {
            assertEquals(200, sendPost("/api/auth/login", "203.0.113.1").getStatus());
        }

        MockHttpServletResponse limited = sendPost("/api/auth/login", "203.0.113.1");
        assertEquals(429, limited.getStatus());
        assertEquals("60", limited.getHeader("Retry-After"));
        assertEquals(200, sendPost("/api/auth/login", "203.0.113.2").getStatus());

        ticker.addAndGet(Duration.ofMinutes(1).toNanos());
        assertEquals(200, sendPost("/api/auth/login", "203.0.113.1").getStatus());
    }

    @Test
    void limitsContactSubmissionsToFivePerTenMinutes() throws Exception {
        for (int attempt = 0; attempt < 5; attempt++) {
            assertEquals(200, sendPost("/api/public/contacts", "203.0.113.3").getStatus());
        }

        MockHttpServletResponse limited = sendPost("/api/public/contacts", "203.0.113.3");
        assertEquals(429, limited.getStatus());
        assertEquals("600", limited.getHeader("Retry-After"));

        ticker.addAndGet(Duration.ofMinutes(10).toNanos());
        assertEquals(200, sendPost("/api/public/contacts", "203.0.113.3").getStatus());
    }

    @Test
    void onlyLimitsPostRequestsToProtectedEndpoints() throws Exception {
        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/auth/login");
        request.addHeader("X-Real-IP", "203.0.113.4");
        MockHttpServletResponse response = new MockHttpServletResponse();
        filter.doFilter(request, response, new MockFilterChain());
        assertEquals(200, response.getStatus());

        for (int attempt = 0; attempt < 10; attempt++) {
            assertEquals(200, sendPost("/api/auth/login", "203.0.113.4").getStatus());
        }
        assertEquals(429, sendPost("/api/auth/login", "203.0.113.4").getStatus());
    }

    private MockHttpServletResponse sendPost(String path, String ip) throws Exception {
        MockHttpServletRequest request = new MockHttpServletRequest("POST", path);
        request.addHeader("X-Real-IP", ip);
        MockHttpServletResponse response = new MockHttpServletResponse();
        filter.doFilter(request, response, new MockFilterChain());
        return response;
    }
}
