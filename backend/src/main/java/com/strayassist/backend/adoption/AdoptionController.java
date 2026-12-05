package com.strayassist.backend.adoption;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/adoption-applications")
class AdoptionController {

    private final AdoptionService service;

    AdoptionController(AdoptionService service) {
        this.service = service;
    }

    // POST /api/adoption-applications (multipart/form-data)
    // Returns 201 { "id": "..." }. Nothing else about the application is sent back, since it holds personal details.
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    Map<String, String> submit(@Valid @ModelAttribute AdoptionRequest request) {
        return Map.of("id", service.submit(request));
    }
}
