package com.bragancatech.security;

import java.io.IOException;
import java.time.Duration;
import java.util.ArrayDeque;
import java.util.Map;
import java.util.Objects;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;
import java.util.concurrent.atomic.AtomicLong;
import java.util.concurrent.locks.ReentrantLock;
import java.util.function.LongSupplier;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.web.filter.OncePerRequestFilter;

public final class IpRateLimitFilter extends OncePerRequestFilter {
    private static final Logger LOGGER = LoggerFactory.getLogger(IpRateLimitFilter.class);
    private static final int MAX_TRACKED_CLIENT_KEYS = 50_000;
    private static final long CLEANUP_INTERVAL_NANOS = Duration.ofMinutes(1).toNanos();
    private static final String RATE_LIMITED_MESSAGE = "Muitas requisições. Tente novamente mais tarde.";

    private static final Map<String, Policy> POLICIES = Map.of(
            "/api/auth/login", new Policy(10, Duration.ofMinutes(1).toNanos()),
            "/api/public/contacts", new Policy(5, Duration.ofMinutes(10).toNanos()));

    private final SecurityErrorResponseWriter errorResponseWriter;
    private final LongSupplier ticker;
    private final ConcurrentMap<ClientKey, RequestWindow> windows = new ConcurrentHashMap<>();
    private final ReentrantLock cleanupLock = new ReentrantLock();
    private final AtomicLong lastCapacityWarningNanos = new AtomicLong(Long.MIN_VALUE);
    private volatile long lastCleanupNanos;

    public IpRateLimitFilter(SecurityErrorResponseWriter errorResponseWriter) {
        this(errorResponseWriter, System::nanoTime);
    }

    IpRateLimitFilter(SecurityErrorResponseWriter errorResponseWriter, LongSupplier ticker) {
        this.errorResponseWriter = Objects.requireNonNull(errorResponseWriter);
        this.ticker = Objects.requireNonNull(ticker);
        this.lastCleanupNanos = ticker.getAsLong();
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {
        Policy policy = POLICIES.get(request.getRequestURI());
        if (policy == null || !"POST".equalsIgnoreCase(request.getMethod())) {
            filterChain.doFilter(request, response);
            return;
        }

        long now = ticker.getAsLong();
        ClientKey key = new ClientKey(clientIp(request), request.getRequestURI());
        RequestWindow window = getWindow(key, policy, now);
        if (window == null) {
            errorResponseWriter.write(response, HttpStatus.SERVICE_UNAVAILABLE,
                    "RATE_LIMITER_CAPACITY", "Limitação de requisições temporariamente indisponível");
            return;
        }

        if (!window.tryAcquire(now, policy)) {
            response.setHeader(HttpHeaders.RETRY_AFTER,
                    Long.toString(window.retryAfterSeconds(now, policy)));
            errorResponseWriter.write(response, HttpStatus.TOO_MANY_REQUESTS,
                    "RATE_LIMITED", RATE_LIMITED_MESSAGE);
            return;
        }

        filterChain.doFilter(request, response);
    }

    private RequestWindow getWindow(ClientKey key, Policy policy, long now) {
        RequestWindow existing = windows.get(key);
        if (existing != null) {
            return existing;
        }

        synchronized (windows) {
            existing = windows.get(key);
            if (existing != null) {
                return existing;
            }

            cleanupExpired(now, false);
            if (windows.size() >= MAX_TRACKED_CLIENT_KEYS) {
                cleanupExpired(now, true);
                if (windows.size() >= MAX_TRACKED_CLIENT_KEYS) {
                    warnCapacityReached(now);
                    return null;
                }
            }

            RequestWindow created = new RequestWindow();
            windows.put(key, created);
            return created;
        }
    }

    private void cleanupExpired(long now, boolean force) {
        if (!force && now - lastCleanupNanos < CLEANUP_INTERVAL_NANOS) {
            return;
        }
        if (!cleanupLock.tryLock()) {
            return;
        }

        try {
            if (!force && now - lastCleanupNanos < CLEANUP_INTERVAL_NANOS) {
                return;
            }
            windows.entrySet().removeIf(entry -> {
                Policy policy = POLICIES.get(entry.getKey().path());
                return policy == null || entry.getValue().isExpired(now, policy);
            });
            lastCleanupNanos = now;
        } finally {
            cleanupLock.unlock();
        }
    }

    private void warnCapacityReached(long now) {
        long lastWarning = lastCapacityWarningNanos.get();
        if ((lastWarning == Long.MIN_VALUE || now - lastWarning >= CLEANUP_INTERVAL_NANOS)
                && lastCapacityWarningNanos.compareAndSet(lastWarning, now)) {
            LOGGER.warn("IP rate limiter reached its tracked-client capacity; rejecting new client keys");
        }
    }

    private static String clientIp(HttpServletRequest request) {
        String forwardedAddress = request.getHeader("X-Real-IP");
        if (forwardedAddress != null && !forwardedAddress.isBlank()) {
            return forwardedAddress.trim();
        }
        String remoteAddress = request.getRemoteAddr();
        return remoteAddress == null || remoteAddress.isBlank() ? "unknown" : remoteAddress;
    }

    private record Policy(int maximumRequests, long windowNanos) {
    }

    private record ClientKey(String clientIp, String path) {
    }

    private static final class RequestWindow {
        private final ArrayDeque<Long> timestamps = new ArrayDeque<>();

        private synchronized boolean tryAcquire(long now, Policy policy) {
            removeExpired(now, policy.windowNanos());
            if (timestamps.size() >= policy.maximumRequests()) {
                return false;
            }
            timestamps.addLast(now);
            return true;
        }

        private synchronized long retryAfterSeconds(long now, Policy policy) {
            removeExpired(now, policy.windowNanos());
            if (timestamps.isEmpty()) {
                return 1;
            }
            long remainingNanos = policy.windowNanos() - (now - timestamps.peekFirst());
            return Math.max(1, (remainingNanos + 999_999_999L) / 1_000_000_000L);
        }

        private synchronized boolean isExpired(long now, Policy policy) {
            removeExpired(now, policy.windowNanos());
            return timestamps.isEmpty();
        }

        private void removeExpired(long now, long windowNanos) {
            while (!timestamps.isEmpty() && now - timestamps.peekFirst() >= windowNanos) {
                timestamps.removeFirst();
            }
        }
    }
}
