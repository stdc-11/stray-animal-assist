package com.strayassist.backend.report;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.LinkedHashMap;
import java.util.Map;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockMultipartHttpServletRequestBuilder;

import com.strayassist.backend.ApiTestSupport;

class StrayReportControllerTest extends ApiTestSupport {

    @Test
    void validReportWithoutPhotosReturns201() throws Exception {
        submit(validFields())
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNotEmpty());
    }

    @Test
    void validReportWithPhotosReturns201() throws Exception {
        submit(validFields(), photo(), photo())
                .andExpect(status().isCreated());
    }

    @Test
    void validReportIsSavedWithItsPhotos() throws Exception {
        long photosBefore = savedPhotoCount();
        Map<String, String> fields = validFields();
        fields.put("email", "saved-report@example.com");

        submit(fields, photo(), photo())
                .andExpect(status().isCreated());

        String saved = savedData("stray-reports.json");
        assertTrue(saved.contains("saved-report@example.com"));
        assertTrue(saved.contains("New"));
        assertEquals(photosBefore + 2, savedPhotoCount());
    }

    @Test
    void reportWithCoordinatesReturns201() throws Exception {
        Map<String, String> fields = validFields();
        fields.put("latitude", "13.7565");
        fields.put("longitude", "121.0583");
        submit(fields)
                .andExpect(status().isCreated());
    }

    @Test
    void emptyCoordinatesAreAccepted() throws Exception {
        Map<String, String> fields = validFields();
        fields.put("latitude", "");
        fields.put("longitude", "");
        submit(fields)
                .andExpect(status().isCreated());
    }

    @Test
    void latitudeWithoutLongitudeReturns400() throws Exception {
        Map<String, String> fields = validFields();
        fields.put("latitude", "13.7565");
        submit(fields)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.longitude").exists());
    }

    @Test
    void outOfRangeLatitudeReturns400() throws Exception {
        Map<String, String> fields = validFields();
        fields.put("latitude", "123");
        fields.put("longitude", "121.0583");
        submit(fields)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.latitude").exists());
    }

    @Test
    void missingConditionsReturns400() throws Exception {
        Map<String, String> fields = validFields();
        fields.remove("conditions");
        submit(fields)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.conditions").exists());
    }

    @Test
    void unknownConditionReturns400() throws Exception {
        Map<String, String> fields = validFields();
        fields.put("conditions", "Made up");
        submit(fields)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.conditions").exists());
    }

    @Test
    void zeroAnimalsReturns400() throws Exception {
        Map<String, String> fields = validFields();
        fields.put("animalCount", "0");
        submit(fields)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.animalCount").exists());
    }

    @Test
    void missingConsentReturns400() throws Exception {
        Map<String, String> fields = validFields();
        fields.remove("contactConsent");
        submit(fields)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.contactConsent").exists());
    }

    @Test
    void tooManyPhotosReturns400() throws Exception {
        submit(validFields(), photo(), photo(), photo(), photo(), photo(), photo())
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.animalPhotos").exists());
    }

    @Test
    void nonImagePhotoReturns400() throws Exception {
        MockMultipartFile fake = new MockMultipartFile(
                "animalPhotos", "dog.jpg", "image/jpeg", "this is not an image".getBytes());
        submit(validFields(), fake)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.animalPhotos").exists());
    }

    private ResultActions submit(Map<String, String> fields, MockMultipartFile... files) throws Exception {
        MockMultipartHttpServletRequestBuilder request = multipart("/api/stray-reports");
        for (MockMultipartFile file : files) {
            request.file(file);
        }
        fields.forEach(request::param);
        return mockMvc.perform(request);
    }

    private MockMultipartFile photo() {
        return new MockMultipartFile("animalPhotos", "stray.png", "image/png", png());
    }

    private Map<String, String> validFields() {
        Map<String, String> fields = new LinkedHashMap<>();
        fields.put("animalType", "Dog");
        fields.put("animalCount", "1");
        fields.put("conditions", "Injured");
        fields.put("urgency", "Emergency \u2014 needs help now");
        fields.put("details", "Limping near the market, seems hungry.");
        fields.put("locationText", "Public market, Talisay");
        fields.put("stillThere", "Yes, still there");
        fields.put("firstName", "Ana");
        fields.put("lastName", "Cruz");
        fields.put("email", "ana@example.com");
        fields.put("phone", "+63 912 345 6789");
        fields.put("contactConsent", "on");
        return fields;
    }
}
