package com.strayassist.backend.report;

import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.strayassist.backend.common.ApiException;
import com.strayassist.backend.common.FileStorage;
import com.strayassist.backend.common.JsonStore;

@Service
class StrayReportService {

    private static final String FILE = "stray-reports.json";
    private static final String PRIVATE_FOLDER = "private";
    private static final int MAX_PHOTOS = 5;

    private static final Set<String> CONDITIONS = Set.of(
            "Injured",
            "Sick or weak",
            "Pregnant or nursing",
            "Puppies or kittens",
            "Scared or aggressive",
            "Healthy but stray");

    private final JsonStore store;
    private final FileStorage files;

    StrayReportService(JsonStore store, FileStorage files) {
        this.store = store;
        this.files = files;
    }

    // Checks the rules the annotations can't, saves the photos, stores the
    // report, and returns its new id. Everything is checked before any file
    // is written, so a rejected report leaves nothing behind.
    String submit(StrayReportRequest request) {
        Map<String, String> errors = new LinkedHashMap<>();

        if (!CONDITIONS.containsAll(request.conditions())) {
            errors.put("conditions", "Pick from the listed conditions");
        }

        if (request.latitude() != null && request.longitude() == null) {
            errors.put("longitude", "Longitude is required when latitude is given");
        }
        if (request.longitude() != null && request.latitude() == null) {
            errors.put("latitude", "Latitude is required when longitude is given");
        }

        List<MultipartFile> photos = request.animalPhotos() == null
                ? List.of()
                : request.animalPhotos().stream().filter(photo -> !photo.isEmpty()).toList();
        if (photos.size() > MAX_PHOTOS) {
            errors.put("animalPhotos", "Add up to " + MAX_PHOTOS + " photos");
        }

        if (!errors.isEmpty()) {
            throw ApiException.invalid(errors);
        }

        photos.forEach(photo -> files.check("animalPhotos", photo));

        List<String> savedPhotos = new ArrayList<>();
        for (MultipartFile photo : photos) {
            savedPhotos.add(files.save("animalPhotos", photo, PRIVATE_FOLDER));
        }

        String id = UUID.randomUUID().toString();
        StrayReport report = new StrayReport(
                id,
                Instant.now().toString(),
                "New",
                request.animalType(),
                request.animalCount(),
                List.copyOf(request.conditions()),
                request.urgency(),
                request.details(),
                request.locationText(),
                request.latitude(),
                request.longitude(),
                request.stillThere(),
                request.firstName(),
                request.lastName(),
                request.email(),
                request.phone(),
                request.contactConsent(),
                savedPhotos);

        store.append(FILE, StrayReport.class, report);
        return id;
    }
}
