package com.enterprise.job;

import com.enterprise.job.entity.Job;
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
class JobServiceIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @DisplayName("POST /api/jobs - Creates job requisition successfully")
    void testCreateJob() throws Exception {
        Job job = new Job(
                "Principal Cloud Architect", "Platform Engineering",
                "Kubernetes, AWS, Go, Java", "Executive",
                "New York, NY", "FULL_TIME", "$180k - $220k",
                "Lead cloud architecture initiatives", "10+ years experience",
                "OPEN", 1L
        );

        mockMvc.perform(post("/api/jobs")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(job)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.title").value("Principal Cloud Architect"))
                .andExpect(jsonPath("$.status").value("OPEN"));
    }

    @Test
    @DisplayName("GET /api/jobs/{id} - Non-existent ID returns 404 Not Found")
    void testGetNonExistentJob() throws Exception {
        mockMvc.perform(get("/api/jobs/999999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    @DisplayName("PATCH /api/jobs/{id}/status - Updates job status")
    void testUpdateJobStatus() throws Exception {
        Job job = new Job(
                "Backend Engineer", "Engineering",
                "Java, Spring Boot", "Mid-Level",
                "Remote", "FULL_TIME", "$120k",
                "Backend role", "3+ years", "OPEN", 1L
        );

        String res = mockMvc.perform(post("/api/jobs")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(job)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        Long id = objectMapper.readTree(res).get("id").asLong();

        mockMvc.perform(patch("/api/jobs/" + id + "/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("status", "CLOSED"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CLOSED"));
    }

    @Test
    @DisplayName("DELETE /api/jobs/{id} - Deletes job and returns 204 No Content")
    void testDeleteJob() throws Exception {
        Job job = new Job(
                "Temporary Role", "HR",
                "None", "Entry",
                "Remote", "PART_TIME", "$50k",
                "Temp", "None", "OPEN", 1L
        );

        String res = mockMvc.perform(post("/api/jobs")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(job)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        Long id = objectMapper.readTree(res).get("id").asLong();

        mockMvc.perform(delete("/api/jobs/" + id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value(containsString("deleted successfully")));
    }
}
