package com.enterprise.gateway.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Component
public class JwtUtil {

    private final SecretKey key;

    public JwtUtil(@Value("${jwt.secret:${JWT_SECRET:enterpriseTalentAcquisitionSuperSecretKey2026With256BitsMinimumBitLengthRequiredForHS256Algorithm!}}") String secret) {
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    public Claims getClaimsFromToken(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(key)
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    public boolean isTokenValid(String token) {
        try {
            Claims claims = getClaimsFromToken(token);
            return claims.getExpiration().after(new Date());
        } catch (Exception e) {
            return false;
        }
    }

    public String extractUsername(String token) {
        try {
            return getClaimsFromToken(token).getSubject();
        } catch (Exception e) {
            return null;
        }
    }

    public String extractRole(String token) {
        try {
            Claims claims = getClaimsFromToken(token);
            Object roleObj = claims.get("role");
            return roleObj != null ? roleObj.toString() : "RECRUITER";
        } catch (Exception e) {
            return null;
        }
    }

    public String extractUserId(String token) {
        try {
            Claims claims = getClaimsFromToken(token);
            Object idObj = claims.get("userId");
            return idObj != null ? idObj.toString() : "";
        } catch (Exception e) {
            return "";
        }
    }
}
