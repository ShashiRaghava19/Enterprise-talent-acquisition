package com.enterprise.interview;

import com.enterprise.interview.entity.Interview;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.Map;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class InterviewServiceIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @DisplayName("POST /api/interviews - Schedules interview session successfully")
    void testScheduleInterview() throws Exception {
        Interview interview = new Interview(
                101L, 201L, "Grace Hopper",
                301L, "Chief Architect", 401L, "Alan Turing",
                LocalDateTime.now().plusDays(2), 60, "TECHNICAL",
                "https://meet.enterprise.io/room-101", "SCHEDULED"
        );

        mockMvc.perform(post("/api/interviews")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(interview)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.candidateName").value("Grace Hopper"))
                .andExpect(jsonPath("$.status").value("SCHEDULED"));
    }

    @Test
    @DisplayName("PUT /api/interviews/{id}/feedback - Submits structured evaluation scorecard")
    void testSubmitEvaluationScorecard() throws Exception {
        Interview interview = new Interview(
                102L, 202L, "Linus Torvalds",
                302L, "Kernel Lead", 402L, "Ken Thompson",
                LocalDateTime.now().minusHours(1), 60, "TECHNICAL",
                "https://meet.enterprise.io/room-102", "SCHEDULED"
        );

        String res = mockMvc.perform(post("/api/interviews")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(interview)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        Long id = objectMapper.readTree(res).get("id").asLong();

        Map<String, Object> scorecard = Map.of(
                "rating", 5,
                "overallRating", 4.9,
                "recommendation", "STRONG_HIRE",
                "strengths", "Superb system internals knowledge",
                "detailedFeedback", "Demonstrated exceptional competence in C and OS architecture",
                "status", "COMPLETED"
        );

        mockMvc.perform(put("/api/interviews/" + id + "/feedback")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(scorecard)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("COMPLETED"))
                .andExpect(jsonPath("$.rating").value(5))
                .andExpect(jsonPath("$.feedback").value(containsString("STRONG_HIRE")));
    }

    @Test
    @DisplayName("GET /api/interviews/{id} - Non-existent ID returns 404 Not Found")
    void testGetNonExistentInterview() throws Exception {
        mockMvc.perform(get("/api/interviews/999999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }
}
