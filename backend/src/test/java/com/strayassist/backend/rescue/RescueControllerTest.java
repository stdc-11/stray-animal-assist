package com.strayassist.backend.rescue;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;

import com.strayassist.backend.ApiTestSupport;

class RescueControllerTest extends ApiTestSupport {

    @Test
    void listReturnsSeededRescues() throws Exception {
        mockMvc.perform(get("/api/rescues"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isNotEmpty())
                .andExpect(jsonPath("$[0].slug").exists())
                .andExpect(jsonPath("$[0].status").value("Available"));
    }

    @Test
    void typeFilterOnlyReturnsThatType() throws Exception {
        mockMvc.perform(get("/api/rescues").param("type", "cat"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isNotEmpty())
                .andExpect(jsonPath("$[?(@.type != 'Cat')]").isEmpty());
    }

    @Test
    void unknownFilterValueReturnsEmptyList() throws Exception {
        mockMvc.perform(get("/api/rescues").param("type", "Hamster"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isEmpty());
    }

    @Test
    void findBySlugReturnsTheRescue() throws Exception {
        mockMvc.perform(get("/api/rescues/bada-bing"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.slug").value("bada-bing"));
    }

    @Test
    void unknownSlugReturns404() throws Exception {
        mockMvc.perform(get("/api/rescues/nope"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.detail").value("Rescue not found"));
    }

    @Test
    void postIsNotAllowed() throws Exception {
        mockMvc.perform(post("/api/rescues"))
                .andExpect(status().isMethodNotAllowed());
    }
}
