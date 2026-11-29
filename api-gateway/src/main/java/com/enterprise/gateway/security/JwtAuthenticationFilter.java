package com.enterprise.gateway.security;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.nio.charset.StandardCharsets;
import java.util.List;

@Component
public class JwtAuthenticationFilter implements GlobalFilter, Ordered {

    @Autowired
    private JwtUtil jwtUtil;

    private static final List<String> PUBLIC_ENDPOINTS = List.of(
            "/api/auth/login",
            "/api/auth/register",
            "/api/auth/validate",
            "/eureka",
            "/actuator"
    );

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        ServerHttpRequest request = exchange.getRequest();
        String path = request.getURI().getPath();
        HttpMethod method = request.getMethod();

        // Allow OPTIONS requests (CORS preflight) and open endpoints
        if (HttpMethod.OPTIONS.equals(method) || isPublicEndpoint(path)) {
            return chain.filter(exchange);
        }

        if (!request.getHeaders().containsKey(HttpHeaders.AUTHORIZATION)) {
            return onError(exchange, "Missing Authorization Header", HttpStatus.UNAUTHORIZED);
        }

        String authHeader = request.getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return onError(exchange, "Invalid Authorization Header Format", HttpStatus.UNAUTHORIZED);
        }

        String token = authHeader.substring(7);
        if (!jwtUtil.isTokenValid(token)) {
            return onError(exchange, "Invalid or Expired JWT Token", HttpStatus.UNAUTHORIZED);
        }

        String username = jwtUtil.extractUsername(token);
        String role = jwtUtil.extractRole(token);
        String userId = jwtUtil.extractUserId(token);

        // Role-based authorization enforcement (RBAC)
        if (!isAuthorized(path, method, role)) {
            return onError(exchange, "Access denied: Role " + role + " is not authorized to perform this operation", HttpStatus.FORBIDDEN);
        }

        ServerHttpRequest.Builder reqBuilder = request.mutate()
                .header("X-User-Email", username != null ? username : "")
                .header("X-User-Roles", role != null ? role : "");

        if (userId != null && !userId.isBlank()) {
            reqBuilder.header("X-User-Id", userId);
        }

        return chain.filter(exchange.mutate().request(reqBuilder.build()).build());
    }

    private boolean isPublicEndpoint(String path) {
        return PUBLIC_ENDPOINTS.stream().anyMatch(path::startsWith);
    }

    private boolean isAuthorized(String path, HttpMethod method, String role) {
        if (role == null) {
            return false;
        }
        String normalizedRole = role.replace("ROLE_", "").toUpperCase();

        // ADMIN has complete superuser access
        if ("ADMIN".equals(normalizedRole)) {
            return true;
        }

        // HR_MANAGER and RECRUITER have core talent acquisition access
        if ("HR_MANAGER".equals(normalizedRole) || "RECRUITER".equals(normalizedRole)) {
            return true;
        }

        // Governance endpoint (/api/auth/users/**) is restricted to ADMIN, HR_MANAGER, RECRUITER
        if (path.startsWith("/api/auth/users")) {
            return false;
        }

        // INTERVIEWER role permissions
        if ("INTERVIEWER".equals(normalizedRole)) {
            // Cannot modify or delete job requisitions
            if (path.startsWith("/api/jobs") && (HttpMethod.POST.equals(method) || HttpMethod.PUT.equals(method) || HttpMethod.DELETE.equals(method))) {
                return false;
            }
            // Cannot delete candidates
            if (path.startsWith("/api/candidates") && HttpMethod.DELETE.equals(method)) {
                return false;
            }
            // Cannot move pipeline stages directly
            if (path.contains("/move") && path.startsWith("/api/pipeline")) {
                return false;
            }
            // Allowed to schedule, view, and submit feedback for interviews
            return true;
        }

        // CANDIDATE role permissions
        if ("CANDIDATE".equals(normalizedRole)) {
            // Cannot modify or delete job requisitions
            if (path.startsWith("/api/jobs") && (HttpMethod.POST.equals(method) || HttpMethod.PUT.equals(method) || HttpMethod.DELETE.equals(method))) {
                return false;
            }
            // Cannot delete candidates
            if (path.startsWith("/api/candidates") && HttpMethod.DELETE.equals(method)) {
                return false;
            }
            // Cannot move pipeline stages directly
            if (path.contains("/move") && path.startsWith("/api/pipeline")) {
                return false;
            }
            // Cannot schedule new interviews or submit evaluation feedback
            if (path.startsWith("/api/interviews") && (HttpMethod.POST.equals(method) || path.contains("/feedback") || path.contains("/cancel"))) {
                return false;
            }
            // Allowed to view jobs, submit applications, view applications, edit candidate profile, view notifications
            return true;
        }

        return false;
    }

    private Mono<Void> onError(ServerWebExchange exchange, String errMessage, HttpStatus httpStatus) {
        ServerHttpResponse response = exchange.getResponse();
        response.setStatusCode(httpStatus);
        response.getHeaders().setContentType(MediaType.APPLICATION_JSON);

        String jsonResponse = String.format(
                "{\"timestamp\":\"%s\",\"status\":%d,\"error\":\"%s\",\"message\":\"%s\"}",
                java.time.Instant.now().toString(),
                httpStatus.value(),
                httpStatus.getReasonPhrase(),
                errMessage
        );

        byte[] bytes = jsonResponse.getBytes(StandardCharsets.UTF_8);
        return response.writeWith(Mono.just(response.bufferFactory().wrap(bytes)));
    }

    @Override
    public int getOrder() {
        return -1; // Highest priority filter
    }
}
