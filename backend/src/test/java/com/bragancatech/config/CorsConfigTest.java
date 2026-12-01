package com.bragancatech.config;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.web.filter.CorsFilter;

class CorsConfigTest {
    @Test
    void allowsOnlyConfiguredOrigins() throws Exception {
        CorsFilter filter = new CorsConfig().corsFilter("https://example.com");

        MockHttpServletResponse allowed = sendPreflight(filter, "https://example.com");
        assertEquals("https://example.com", allowed.getHeader("Access-Control-Allow-Origin"));

        MockHttpServletResponse rejected = sendPreflight(filter, "https://other.example");
        assertNull(rejected.getHeader("Access-Control-Allow-Origin"));
        assertEquals(403, rejected.getStatus());
    }

    private MockHttpServletResponse sendPreflight(CorsFilter filter, String origin) throws Exception {
        MockHttpServletRequest request = new MockHttpServletRequest("OPTIONS", "/api/public/profile");
        request.addHeader("Origin", origin);
        request.addHeader("Access-Control-Request-Method", "GET");
        MockHttpServletResponse response = new MockHttpServletResponse();
        filter.doFilter(request, response, new MockFilterChain());
        return response;
    }
}
