package com.strayassist.backend.shelter;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;

import com.strayassist.backend.ApiTestSupport;

class ShelterControllerTest extends ApiTestSupport {

    @Test
    void listReturnsSeededShelters() throws Exception {
        mockMvc.perform(get("/api/shelters"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isNotEmpty())
                .andExpect(jsonPath("$[0].slug").exists());
    }

    @Test
    void findBySlugReturnsTheShelter() throws Exception {
        mockMvc.perform(get("/api/shelters/talisay"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.slug").value("talisay"));
    }

    @Test
    void unknownSlugReturns404() throws Exception {
        mockMvc.perform(get("/api/shelters/nope"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.detail").value("Shelter not found"));
    }
}
