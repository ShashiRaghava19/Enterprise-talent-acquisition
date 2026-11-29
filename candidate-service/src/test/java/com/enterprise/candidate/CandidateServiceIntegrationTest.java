package com.enterprise.candidate;

import com.enterprise.candidate.entity.Candidate;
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
class CandidateServiceIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @DisplayName("POST /api/candidates - Successfully creates candidate profile")
    void testCreateCandidate() throws Exception {
        Candidate candidate = new Candidate(
                "Sara Connor", "sara.connor@test.com", "9876543210",
                "San Francisco, CA", "Senior Security Engineer",
                "Java, Spring Boot, AWS, Docker", 8, "B.S. Computer Science",
                "https://storage.enterprise.io/resumes/sara.pdf",
                "Experienced security engineer", "ACTIVE"
        );

        mockMvc.perform(post("/api/candidates")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(candidate)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.fullName").value("Sara Connor"))
                .andExpect(jsonPath("$.email").value("sara.connor@test.com"));
    }

    @Test
    @DisplayName("GET /api/candidates/{id} - Non-existent ID returns 404 Not Found")
    void testGetNonExistentCandidate() throws Exception {
        mockMvc.perform(get("/api/candidates/999999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    @DisplayName("PATCH /api/candidates/{id}/status - Updates candidate status")
    void testUpdateStatus() throws Exception {
        Candidate candidate = new Candidate(
                "David Miller", "david.miller." + System.currentTimeMillis() + "@test.com", "1234567890",
                "Austin, TX", "Full Stack Dev",
                "React, Node.js", 4, "B.S. Information Systems",
                "resume.pdf", "Full stack engineer", "ACTIVE"
        );

        String res = mockMvc.perform(post("/api/candidates")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(candidate)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        Long id = objectMapper.readTree(res).get("id").asLong();

        mockMvc.perform(patch("/api/candidates/" + id + "/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("status", "INTERVIEW"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("INTERVIEW"));
    }

    @Test
    @DisplayName("DELETE /api/candidates/{id} - Successfully removes candidate")
    void testDeleteCandidate() throws Exception {
        Candidate candidate = new Candidate(
                "Temp Candidate", "temp." + System.currentTimeMillis() + "@test.com", "0000000000",
                "Remote", "Intern",
                "Java", 1, "High School",
                "resume.pdf", "Intern", "ACTIVE"
        );

        String res = mockMvc.perform(post("/api/candidates")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(candidate)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        Long id = objectMapper.readTree(res).get("id").asLong();

        mockMvc.perform(delete("/api/candidates/" + id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value(containsString("deleted successfully")));
    }
}
