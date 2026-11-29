package com.enterprise.gateway.security;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.mock.http.server.reactive.MockServerHttpRequest;
import org.springframework.mock.web.server.MockServerWebExchange;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.Map;
import java.util.concurrent.atomic.AtomicBoolean;

import static org.junit.jupiter.api.Assertions.*;

class JwtAuthenticationFilterTest {

    private static final String TEST_SECRET = "enterpriseTalentAcquisitionSuperSecretKey2026With256BitsMinimumBitLengthRequiredForHS256Algorithm!";
    private JwtAuthenticationFilter filter;
    private JwtUtil jwtUtil;
    private SecretKey key;

    @BeforeEach
    void setUp() {
        jwtUtil = new JwtUtil(TEST_SECRET);
        filter = new JwtAuthenticationFilter();
        ReflectionTestUtils.setField(filter, "jwtUtil", jwtUtil);
        key = Keys.hmacShaKeyFor(TEST_SECRET.getBytes(StandardCharsets.UTF_8));
    }

    private String generateToken(String username, String role, Long userId, long durationMs) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + durationMs);

        return Jwts.builder()
                .setClaims(Map.of("role", role, "userId", userId, "name", "Test User"))
                .setSubject(username)
                .setIssuedAt(now)
                .setExpiration(expiry)
                .signWith(key)
                .compact();
    }

    @Test
    @DisplayName("Public endpoints bypass JWT filter without Authorization header")
    void testPublicEndpointsBypass() {
        String[] publicPaths = {"/api/auth/login", "/api/auth/register", "/api/auth/validate", "/eureka/apps"};

        for (String path : publicPaths) {
            MockServerHttpRequest req = MockServerHttpRequest.post(path).build();
            MockServerWebExchange exchange = MockServerWebExchange.from(req);

            AtomicBoolean chainCalled = new AtomicBoolean(false);
            GatewayFilterChain chain = ex -> {
                chainCalled.set(true);
                return Mono.empty();
            };

            filter.filter(exchange, chain).block();
            assertTrue(chainCalled.get(), "Chain should be called for public path: " + path);
        }
    }

    @Test
    @DisplayName("Missing Authorization header on protected route returns 401 Unauthorized")
    void testMissingAuthorizationHeaderReturns401() {
        MockServerHttpRequest req = MockServerHttpRequest.get("/api/candidates").build();
        MockServerWebExchange exchange = MockServerWebExchange.from(req);

        filter.filter(exchange, ex -> Mono.empty()).block();

        assertEquals(HttpStatus.UNAUTHORIZED, exchange.getResponse().getStatusCode());
    }

    @Test
    @DisplayName("Invalid header format (not Bearer) returns 401 Unauthorized")
    void testInvalidHeaderFormatReturns401() {
        MockServerHttpRequest req = MockServerHttpRequest.get("/api/candidates")
                .header(HttpHeaders.AUTHORIZATION, "Basic dXNlcjpwYXNz")
                .build();
        MockServerWebExchange exchange = MockServerWebExchange.from(req);

        filter.filter(exchange, ex -> Mono.empty()).block();

        assertEquals(HttpStatus.UNAUTHORIZED, exchange.getResponse().getStatusCode());
    }

    @Test
    @DisplayName("Expired JWT token on protected route returns 401 Unauthorized")
    void testExpiredTokenReturns401() {
        String expiredToken = generateToken("user@company.com", "RECRUITER", 1L, -10000);

        MockServerHttpRequest req = MockServerHttpRequest.get("/api/jobs")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + expiredToken)
                .build();
        MockServerWebExchange exchange = MockServerWebExchange.from(req);

        filter.filter(exchange, ex -> Mono.empty()).block();

        assertEquals(HttpStatus.UNAUTHORIZED, exchange.getResponse().getStatusCode());
    }

    @Test
    @DisplayName("Valid Recruiter token allows access and injects identity headers")
    void testValidRecruiterAccess() {
        String token = generateToken("recruiter@company.com", "RECRUITER", 10L, 3600000);

        MockServerHttpRequest req = MockServerHttpRequest.get("/api/candidates")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                .build();
        MockServerWebExchange exchange = MockServerWebExchange.from(req);

        AtomicBoolean chainCalled = new AtomicBoolean(false);
        GatewayFilterChain chain = ex -> {
            chainCalled.set(true);
            assertEquals("recruiter@company.com", ex.getRequest().getHeaders().getFirst("X-User-Email"));
            assertEquals("RECRUITER", ex.getRequest().getHeaders().getFirst("X-User-Roles"));
            assertEquals("10", ex.getRequest().getHeaders().getFirst("X-User-Id"));
            return Mono.empty();
        };

        filter.filter(exchange, chain).block();
        assertTrue(chainCalled.get());
    }

    @Test
    @DisplayName("Candidate accessing /api/auth/users is denied with 403 Forbidden")
    void testCandidateForbiddenFromUserManagement() {
        String token = generateToken("candidate@company.com", "CANDIDATE", 20L, 3600000);

        MockServerHttpRequest req = MockServerHttpRequest.get("/api/auth/users")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                .build();
        MockServerWebExchange exchange = MockServerWebExchange.from(req);

        filter.filter(exchange, ex -> Mono.empty()).block();

        assertEquals(HttpStatus.FORBIDDEN, exchange.getResponse().getStatusCode());
    }

    @Test
    @DisplayName("Candidate deleting a job is denied with 403 Forbidden")
    void testCandidateForbiddenFromDeletingJob() {
        String token = generateToken("candidate@company.com", "CANDIDATE", 20L, 3600000);

        MockServerHttpRequest req = MockServerHttpRequest.delete("/api/jobs/1")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                .build();
        MockServerWebExchange exchange = MockServerWebExchange.from(req);

        filter.filter(exchange, ex -> Mono.empty()).block();

        assertEquals(HttpStatus.FORBIDDEN, exchange.getResponse().getStatusCode());
    }

    @Test
    @DisplayName("Interviewer deleting a job is denied with 403 Forbidden")
    void testInterviewerForbiddenFromDeletingJob() {
        String token = generateToken("interviewer@company.com", "INTERVIEWER", 30L, 3600000);

        MockServerHttpRequest req = MockServerHttpRequest.delete("/api/jobs/1")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                .build();
        MockServerWebExchange exchange = MockServerWebExchange.from(req);

        filter.filter(exchange, ex -> Mono.empty()).block();

        assertEquals(HttpStatus.FORBIDDEN, exchange.getResponse().getStatusCode());
    }
}
