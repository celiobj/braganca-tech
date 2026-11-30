package com.bragancatech.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;

class CookieBearerTokenResolverTest {
    private final CookieBearerTokenResolver resolver = new CookieBearerTokenResolver();

    @Test
    void shouldResolveSessionTokenFromHttpCookie() {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setCookies(new Cookie("BT_SESSION", "test-token"));

        assertEquals("test-token", resolver.resolve(request));
    }

    @Test
    void shouldIgnoreEmptySessionCookie() {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setCookies(new Cookie("BT_SESSION", ""));

        assertNull(resolver.resolve(request));
    }
}
