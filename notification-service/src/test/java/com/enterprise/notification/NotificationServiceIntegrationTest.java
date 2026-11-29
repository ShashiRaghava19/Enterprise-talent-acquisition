package com.enterprise.notification;

import com.enterprise.notification.entity.Notification;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class NotificationServiceIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @DisplayName("POST /api/notifications - Dispatches notification successfully")
    void testSendNotification() throws Exception {
        Notification notif = new Notification(
                10L, "recruiter@company.com", "Stage Progression",
                "Candidate moved to SHORTLISTED stage", "STAGE_CHANGE"
        );

        mockMvc.perform(post("/api/notifications")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(notif)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.title").value("Stage Progression"))
                .andExpect(jsonPath("$.read").value(false));
    }

    @Test
    @DisplayName("PUT /api/notifications/{id}/read - Marks notification as read")
    void testMarkAsRead() throws Exception {
        Notification notif = new Notification(
                11L, "hr@company.com", "Offer Extended",
                "Offer extended to candidate", "OFFER"
        );

        String res = mockMvc.perform(post("/api/notifications")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(notif)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        Long id = objectMapper.readTree(res).get("id").asLong();

        mockMvc.perform(put("/api/notifications/" + id + "/read"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.read").value(true));
    }

    @Test
    @DisplayName("PUT /api/notifications/{id}/read - Non-existent ID returns 404 Not Found")
    void testGetNonExistentNotification() throws Exception {
        mockMvc.perform(put("/api/notifications/999999/read"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }
}
