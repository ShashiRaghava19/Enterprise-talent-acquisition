package com.enterprise.application;

import com.enterprise.application.entity.Application;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Map;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class ApplicationServiceIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @DisplayName("POST /api/applications - Creates application successfully (201 Created)")
    void testCreateApplicationSuccess() throws Exception {
        Application app = new Application(
                888L, "Test Candidate", "candidate888@test.com",
                999L, "Senior Cloud Architect", "Engineering",
                "APPLIED", 1L, "Lead Recruiter", "Cover letter text", 90
        );

        mockMvc.perform(post("/api/applications")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(app)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.candidateId").value(888))
                .andExpect(jsonPath("$.jobId").value(999))
                .andExpect(jsonPath("$.status").value("APPLIED"));
    }

    @Test
    @DisplayName("POST /api/applications - Duplicate application returns 409 Conflict")
    void testDuplicateApplicationReturns409() throws Exception {
        Application app = new Application(
                777L, "Duplicate Candidate", "candidate777@test.com",
                666L, "Frontend Engineer", "Engineering",
                "APPLIED", 1L, "Recruiter", "Cover note", 85
        );

        // First submission -> 201 Created
        mockMvc.perform(post("/api/applications")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(app)))
                .andExpect(status().isCreated());

        // Second submission -> 409 Conflict
        mockMvc.perform(post("/api/applications")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(app)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.error").value("Conflict"))
                .andExpect(jsonPath("$.message").value(containsString("already applied")));
    }

    @Test
    @DisplayName("POST /api/applications - Missing candidate ID returns 400 Bad Request")
    void testMissingCandidateIdReturns400() throws Exception {
        Application app = new Application();
        app.setJobId(123L);

        mockMvc.perform(post("/api/applications")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(app)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.error").value("Bad Request"))
                .andExpect(jsonPath("$.message").value(containsString("Candidate ID is required")));
    }

    @Test
    @DisplayName("GET /api/applications/{id} - Non-existent ID returns 404 Not Found")
    void testGetNonExistentApplicationReturns404() throws Exception {
        mockMvc.perform(get("/api/applications/999999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.error").value("Not Found"));
    }

    @Test
    @DisplayName("PATCH /api/applications/{id}/status - Updates application status")
    void testUpdateApplicationStatus() throws Exception {
        Application app = new Application(
                555L, "Status Candidate", "candidate555@test.com",
                444L, "Backend Dev", "Engineering",
                "APPLIED", 1L, "Recruiter", "Cover note", 88
        );
        String response = mockMvc.perform(post("/api/applications")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(app)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        Long appId = objectMapper.readTree(response).get("id").asLong();

        mockMvc.perform(patch("/api/applications/" + appId + "/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("status", "SHORTLISTED"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SHORTLISTED"));
    }
}
