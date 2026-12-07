package com.strayassist.backend.rescue;

import java.util.*;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.strayassist.backend.common.ApiException;

@RestController
@RequestMapping("/api/rescues")
public class RescueController {

    private final Rescues rescues;

    RescueController(Rescues rescues) {
        this.rescues = rescues;
    }

    // GET /api/rescues, optionally filtered, e.g. ?shelter=talisay&type=Cat
    @GetMapping
    List<Rescue> list(
            @RequestParam(required = false) String shelter,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String gender,
            @RequestParam(required = false) String status) {
        return rescues.search(shelter, type, gender, status);
    }

    // GET /api/rescues/{slug}, or a 404 JSON error if the slug doesn't exist
    @GetMapping("/{slug}")
    Rescue get(@PathVariable String slug) {
        return rescues.find(slug)
                .orElseThrow(() -> ApiException.notFound("Rescue not found"));
    }
}
