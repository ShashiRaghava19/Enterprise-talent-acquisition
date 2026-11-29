package com.enterprise.pipeline;

import com.enterprise.pipeline.dto.MoveStageRequest;
import com.enterprise.pipeline.entity.CandidatePipeline;
import com.enterprise.pipeline.entity.PipelineStage;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class PipelineServiceIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @DisplayName("POST /api/pipeline - Initializes pipeline at stage APPLIED")
    void testInitializePipeline() throws Exception {
        CandidatePipeline cp = new CandidatePipeline(
                201L, 301L, "Integration Candidate", "candidate201@test.com",
                "Java, Cloud", 5, 401L, "Staff Engineer",
                PipelineStage.APPLIED, 1L, "Lead Recruiter"
        );

        mockMvc.perform(post("/api/pipeline")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(cp)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.currentStage").value("APPLIED"));
    }

    @Test
    @DisplayName("POST /api/pipeline/{id}/move - Valid stage movement and audit recording")
    void testValidStageMovementAndHistory() throws Exception {
        // Step 1: Create pipeline
        CandidatePipeline cp = new CandidatePipeline(
                202L, 302L, "Stage Move Candidate", "candidate202@test.com",
                "Kubernetes, Go", 6, 402L, "DevOps Engineer",
                PipelineStage.APPLIED, 1L, "Recruiter"
        );

        String createRes = mockMvc.perform(post("/api/pipeline")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(cp)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        Long pipeId = objectMapper.readTree(createRes).get("id").asLong();

        // Step 2: Valid move from APPLIED -> SCREENING
        MoveStageRequest moveReq = new MoveStageRequest(
                PipelineStage.SCREENING, 1L, "Recruiter", "Passed initial filter"
        );
        moveReq.setForceMove(false);

        mockMvc.perform(post("/api/pipeline/" + pipeId + "/move")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(moveReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.currentStage").value("SCREENING"));

        // Step 3: Verify audit history
        mockMvc.perform(get("/api/pipeline/" + pipeId + "/history"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(2))))
                .andExpect(jsonPath("$[0].toStage").value("SCREENING"));
    }

    @Test
    @DisplayName("POST /api/pipeline/{id}/move - Invalid non-sequential transition returns 400 Bad Request")
    void testInvalidTransitionReturns400() throws Exception {
        CandidatePipeline cp = new CandidatePipeline(
                203L, 303L, "Jump Candidate", "candidate203@test.com",
                "Selenium, Java", 4, 403L, "QA Lead",
                PipelineStage.APPLIED, 1L, "Recruiter"
        );

        String createRes = mockMvc.perform(post("/api/pipeline")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(cp)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        Long pipeId = objectMapper.readTree(createRes).get("id").asLong();

        // Illegal jump from APPLIED directly to HIRED without forceMove
        MoveStageRequest moveReq = new MoveStageRequest(
                PipelineStage.HIRED, 1L, "Recruiter", "Attempting illegal direct jump"
        );
        moveReq.setForceMove(false);

        mockMvc.perform(post("/api/pipeline/" + pipeId + "/move")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(moveReq)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value(containsString("Invalid stage transition")));
    }

    @Test
    @DisplayName("GET /api/pipeline/kanban - Returns grouped pipeline stages")
    void testKanbanBoard() throws Exception {
        mockMvc.perform(get("/api/pipeline/kanban"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.APPLIED").isArray())
                .andExpect(jsonPath("$.SHORTLISTED").isArray());
    }
}
