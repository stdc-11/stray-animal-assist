package com.strayassist.backend;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;

@RestController
@RequestMapping("/api/adoption")
public class AdoptionController {

    AdoptionService adoptionService;

    public AdoptionController(AdoptionService adoptionService) {
        this.adoptionService = adoptionService;
    }

    @PostMapping
    public ResponseEntity<AdoptionApplication> submitApplication(
            @ModelAttribute AdoptionApplication application) {

        return ResponseEntity.ok(
                adoptionService.submitApplication(application)
        );
    }

    @PutMapping("/{id}/approve")
    public ResponseEntity<AdoptionApplication> approveApplication(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                adoptionService.approveApplication(id)
        );
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<AdoptionApplication> rejectApplication(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                adoptionService.rejectApplication(id)
        );
    }
}