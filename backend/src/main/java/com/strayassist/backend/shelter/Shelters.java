package com.strayassist.backend.shelter;

import java.util.*;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.strayassist.backend.common.ApiException;

@RestController
@RequestMapping("/api/shelters")
class ShelterController {

    private final Shelters shelters;

    ShelterController(Shelters shelters) {
        this.shelters = shelters;
    }

    // GET /api/shelters
    @GetMapping
    List<Shelter> list() {
        return shelters.all();
    }

    // GET /api/shelters/{slug}, or a 404 JSON error if the slug doesn't exist
    @GetMapping("/{slug}")
    Shelter get(@PathVariable String slug) {
        return shelters.find(slug)
                .orElseThrow(() -> ApiException.notFound("Shelter not found"));
    }
}
