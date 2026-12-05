package com.strayassist.backend.report;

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
@RequestMapping("/api/stray-reports")
class StrayReportController {

    private final StrayReportService service;

    StrayReportController(StrayReportService service) {
        this.service = service;
    }

    // POST /api/stray-reports (multipart/form-data)
    // Returns 201 { "id": "..." }. Nothing else about the report is sent
    // back, since it holds the reporter's contact details.
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    Map<String, String> submit(@Valid @ModelAttribute StrayReportRequest request) {
        return Map.of("id", service.submit(request));
    }
}
