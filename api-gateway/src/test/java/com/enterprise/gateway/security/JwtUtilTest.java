package com.enterprise.gateway.security;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class JwtUtilTest {

    private static final String TEST_SECRET = "enterpriseTalentAcquisitionSuperSecretKey2026With256BitsMinimumBitLengthRequiredForHS256Algorithm!";
    private JwtUtil jwtUtil;
    private SecretKey key;

    @BeforeEach
    void setUp() {
        jwtUtil = new JwtUtil(TEST_SECRET);
        key = Keys.hmacShaKeyFor(TEST_SECRET.getBytes(StandardCharsets.UTF_8));
    }

    private String createTestToken(String username, String role, Long userId, long durationMs) {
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
    @DisplayName("Valid token verification and claims extraction")
    void testValidToken() {
        String token = createTestToken("recruiter@company.com", "RECRUITER", 42L, 3600000);

        assertTrue(jwtUtil.isTokenValid(token));
        assertEquals("recruiter@company.com", jwtUtil.extractUsername(token));
        assertEquals("RECRUITER", jwtUtil.extractRole(token));
        assertEquals("42", jwtUtil.extractUserId(token));
    }

    @Test
    @DisplayName("Expired JWT token is rejected")
    void testExpiredToken() {
        // Token expired 10 seconds ago
        Date past = new Date(System.currentTimeMillis() - 10000);
        Date earlier = new Date(System.currentTimeMillis() - 20000);

        String expiredToken = Jwts.builder()
                .setClaims(Map.of("role", "CANDIDATE"))
                .setSubject("candidate@company.com")
                .setIssuedAt(earlier)
                .setExpiration(past)
                .signWith(key)
                .compact();

        assertFalse(jwtUtil.isTokenValid(expiredToken));
    }

    @Test
    @DisplayName("Tampered JWT signature is rejected")
    void testTamperedToken() {
        String token = createTestToken("admin@company.com", "ADMIN", 1L, 3600000);
        String tampered = token.substring(0, token.length() - 5) + "ABCDE";

        assertFalse(jwtUtil.isTokenValid(tampered));
    }

    @Test
    @DisplayName("Malformed token strings return false without crashing")
    void testMalformedTokens() {
        assertFalse(jwtUtil.isTokenValid(""));
        assertFalse(jwtUtil.isTokenValid("invalid.string.format"));
        assertFalse(jwtUtil.isTokenValid(null));
    }
}
