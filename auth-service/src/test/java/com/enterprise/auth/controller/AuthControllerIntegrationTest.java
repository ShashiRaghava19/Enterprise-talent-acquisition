package com.enterprise.auth.controller;

import com.enterprise.auth.dto.LoginRequest;
import com.enterprise.auth.dto.RegisterRequest;
import com.enterprise.auth.entity.Role;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class AuthControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @DisplayName("POST /api/auth/login - Success returns 200 OK and JWT token")
    void testLoginSuccess() throws Exception {
        LoginRequest request = new LoginRequest("recruiter@company.com", "password123");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isString())
                .andExpect(jsonPath("$.user.email").value("recruiter@company.com"))
                .andExpect(jsonPath("$.user.role").value("RECRUITER"));
    }

    @Test
    @DisplayName("POST /api/auth/login - Wrong password returns 401 Unauthorized")
    void testLoginWrongPasswordReturns401() throws Exception {
        LoginRequest request = new LoginRequest("recruiter@company.com", "wrongPasswordHere");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.error").value("Unauthorized"))
                .andExpect(jsonPath("$.message").value(containsString("Incorrect password")));
    }

    @Test
    @DisplayName("POST /api/auth/login - Non-existent user returns 401 Unauthorized")
    void testLoginNonExistentUserReturns401() throws Exception {
        LoginRequest request = new LoginRequest("ghost@company.com", "password123");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.error").value("Unauthorized"))
                .andExpect(jsonPath("$.message").value(containsString("User not found")));
    }

    @Test
    @DisplayName("POST /api/auth/register - Success returns 201 Created")
    void testRegisterSuccess() throws Exception {
        RegisterRequest request = new RegisterRequest(
                "New Candidate",
                "candidate.new." + System.currentTimeMillis() + "@test.com",
                "password123",
                Role.CANDIDATE,
                "Engineering"
        );

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").isString())
                .andExpect(jsonPath("$.user.email").value(request.getEmail()))
                .andExpect(jsonPath("$.user.role").value("CANDIDATE"));
    }

    @Test
    @DisplayName("POST /api/auth/register - Duplicate email returns 409 Conflict")
    void testRegisterDuplicateEmailReturns409() throws Exception {
        RegisterRequest request = new RegisterRequest(
                "Duplicate Admin",
                "admin@company.com", // Already seeded
                "password123",
                Role.ADMIN,
                "Executive"
        );

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.error").value("Conflict"))
                .andExpect(jsonPath("$.message").value(containsString("already registered")));
    }

    @Test
    @DisplayName("GET /api/auth/validate - Returns valid true for fresh token, false for tampered token")
    void testTokenValidationEndpoint() throws Exception {
        // Step 1: Login to get fresh token
        LoginRequest loginReq = new LoginRequest("recruiter@company.com", "password123");
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginReq)))
                .andExpect(status().isOk())
                .andReturn();

        String responseString = result.getResponse().getContentAsString();
        String token = objectMapper.readTree(responseString).get("token").asText();

        // Step 2: Validate token
        mockMvc.perform(get("/api/auth/validate").param("token", token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.valid").value(true));

        // Step 3: Validate tampered token
        mockMvc.perform(get("/api/auth/validate").param("token", token + "tampered"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.valid").value(false));
    }
}
