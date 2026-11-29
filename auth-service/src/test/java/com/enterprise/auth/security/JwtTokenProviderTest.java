package com.enterprise.auth.security;

import com.enterprise.auth.entity.Role;
import com.enterprise.auth.entity.User;
import io.jsonwebtoken.Claims;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class JwtTokenProviderTest {

    private static final String TEST_SECRET = "enterpriseTalentAcquisitionSuperSecretKey2026With256BitsMinimumBitLengthRequiredForHS256Algorithm!";
    private JwtTokenProvider jwtTokenProvider;

    @BeforeEach
    void setUp() {
        jwtTokenProvider = new JwtTokenProvider(TEST_SECRET, 3600000L); // 1 hour
    }

    @Test
    @DisplayName("Generate token and validate claims correctly")
    void testGenerateAndValidateToken() {
        User user = new User("Alice Recruiter", "alice@company.com", "hashedpwd", Role.RECRUITER, "Talent Acquisition");
        user.setId(101L);

        String token = jwtTokenProvider.generateToken(user);
        assertNotNull(token);
        assertTrue(jwtTokenProvider.validateToken(token));

        Claims claims = jwtTokenProvider.getClaimsFromToken(token);
        assertEquals("alice@company.com", claims.getSubject());
        assertEquals("RECRUITER", claims.get("role"));
        assertEquals(101, ((Number) claims.get("userId")).intValue());
        assertEquals("Alice Recruiter", claims.get("name"));
    }

    @Test
    @DisplayName("Reject expired JWT token")
    void testExpiredTokenValidation() throws InterruptedException {
        // Create a provider with 1ms expiration
        JwtTokenProvider shortLivedProvider = new JwtTokenProvider(TEST_SECRET, 1L);
        User user = new User("Bob Expired", "bob@company.com", "hashedpwd", Role.CANDIDATE, "Engineering");
        user.setId(102L);

        String token = shortLivedProvider.generateToken(user);
        Thread.sleep(10); // Wait for expiration

        assertFalse(shortLivedProvider.validateToken(token), "Expired token should be rejected");
    }

    @Test
    @DisplayName("Reject tampered JWT token signature")
    void testTamperedTokenValidation() {
        User user = new User("Charlie Tampered", "charlie@company.com", "hashedpwd", Role.ADMIN, "Executive");
        user.setId(103L);

        String token = jwtTokenProvider.generateToken(user);
        // Tamper with the payload or signature
        String tamperedToken = token.substring(0, token.lastIndexOf('.') + 1) + "InVaLiDsIgNaTuRe12345";

        assertFalse(jwtTokenProvider.validateToken(tamperedToken), "Tampered token should be rejected");
    }

    @Test
    @DisplayName("Reject malformed / garbage token")
    void testMalformedTokenValidation() {
        assertFalse(jwtTokenProvider.validateToken("not.a.valid.jwt.token"));
        assertFalse(jwtTokenProvider.validateToken(""));
        assertFalse(jwtTokenProvider.validateToken(null));
    }
}
