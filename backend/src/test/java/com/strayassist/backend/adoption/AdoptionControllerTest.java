package com.strayassist.backend.adoption;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.Map;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockMultipartHttpServletRequestBuilder;

import com.strayassist.backend.ApiTestSupport;

class AdoptionControllerTest extends ApiTestSupport {

    @Test
    void validApplicationReturns201WithId() throws Exception {
        submit(validFields(), idPhoto(), homePhoto())
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNotEmpty());
    }

    @Test
    void validApplicationIsSavedWithItsPhotos() throws Exception {
        long photosBefore = savedPhotoCount();
        Map<String, String> fields = validFields();
        fields.put("email", "saved-adoption@example.com");

        submit(fields, idPhoto(), homePhoto(), homePhoto())
                .andExpect(status().isCreated());

        String saved = savedData("adoption-applications.json");
        assertTrue(saved.contains("saved-adoption@example.com"));
        assertTrue(saved.contains("Submitted"));
        assertEquals(photosBefore + 3, savedPhotoCount());
    }

    @Test
    void applicationForKnownAnimalIsAccepted() throws Exception {
        Map<String, String> fields = validFields();
        fields.put("animalSlug", "bada-bing");
        submit(fields, idPhoto(), homePhoto())
                .andExpect(status().isCreated());
    }

    @Test
    void unknownAnimalReturns400() throws Exception {
        Map<String, String> fields = validFields();
        fields.put("animalSlug", "nope");
        submit(fields, idPhoto(), homePhoto())
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.animalSlug").value("Unknown animal"));
    }

    @Test
    void missingConsentReturns400() throws Exception {
        Map<String, String> fields = validFields();
        fields.remove("contactConsent");
        submit(fields, idPhoto(), homePhoto())
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.contactConsent").exists());
    }

    @Test
    void invalidEmailReturns400() throws Exception {
        Map<String, String> fields = validFields();
        fields.put("email", "not-an-email");
        submit(fields, idPhoto(), homePhoto())
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.email").exists());
    }

    @Test
    void underageApplicantReturns400() throws Exception {
        Map<String, String> fields = validFields();
        fields.put("birthDate", LocalDate.now().minusYears(10).toString());
        submit(fields, idPhoto(), homePhoto())
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.birthDate").exists());
    }

    @Test
    void renterMustAnswerLandlordQuestion() throws Exception {
        Map<String, String> fields = validFields();
        fields.put("ownership", "I rent");
        submit(fields, idPhoto(), homePhoto())
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.landlordAllowsPets").exists());
    }

    @Test
    void missingIdPhotoReturns400() throws Exception {
        submit(validFields(), homePhoto())
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.idPhoto").exists());
    }

    @Test
    void missingHomePhotosReturns400() throws Exception {
        submit(validFields(), idPhoto())
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.homePhotos").exists());
    }

    @Test
    void tooManyHomePhotosReturns400() throws Exception {
        submit(validFields(), idPhoto(), homePhoto(), homePhoto(), homePhoto(), homePhoto(), homePhoto())
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.homePhotos").exists());
    }

    @Test
    void nonImageIdPhotoReturns400() throws Exception {
        MockMultipartFile fake = new MockMultipartFile(
                "idPhoto", "id.jpg", "image/jpeg", "this is not an image".getBytes());
        submit(validFields(), fake, homePhoto())
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.idPhoto").exists());
    }

    private ResultActions submit(Map<String, String> fields, MockMultipartFile... files) throws Exception {
        MockMultipartHttpServletRequestBuilder request = multipart("/api/adoption-applications");
        for (MockMultipartFile file : files) {
            request.file(file);
        }
        fields.forEach(request::param);
        return mockMvc.perform(request);
    }

    private MockMultipartFile idPhoto() {
        return new MockMultipartFile("idPhoto", "id.png", "image/png", png());
    }

    private MockMultipartFile homePhoto() {
        return new MockMultipartFile("homePhotos", "home.png", "image/png", png());
    }

    private Map<String, String> validFields() {
        Map<String, String> fields = new LinkedHashMap<>();
        fields.put("firstName", "Ana");
        fields.put("lastName", "Cruz");
        fields.put("email", "ana@example.com");
        fields.put("phone", "+63 912 345 6789");
        fields.put("birthDate", "2000-05-20");
        fields.put("address", "12 Rizal St");
        fields.put("city", "Talisay");
        fields.put("companion", "Dog");
        fields.put("homeType", "House");
        fields.put("ownership", "I own it");
        fields.put("adults", "2");
        fields.put("children", "0");
        fields.put("livingArea", "Indoors");
        fields.put("hoursAlone", "4");
        fields.put("experience", "Grew up with dogs and cared for two.");
        fields.put("reason", "We want a companion for our family.");
        fields.put("referenceName", "Ben Cruz");
        fields.put("referencePhone", "+63 917 000 0000");
        fields.put("homeVisitConsent", "on");
        fields.put("returnPolicyConsent", "on");
        fields.put("contactConsent", "on");
        return fields;
    }
}
