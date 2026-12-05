package com.strayassist.backend.adoption;

import java.time.Instant;
import java.time.LocalDate;
import java.time.Period;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.strayassist.backend.common.ApiException;
import com.strayassist.backend.common.FileStorage;
import com.strayassist.backend.common.JsonStore;
import com.strayassist.backend.rescue.Rescues;

@Service
class AdoptionService {

    private static final String FILE = "adoption-applications.json";
    private static final String PRIVATE_FOLDER = "private";
    private static final int MIN_AGE = 18;
    private static final int MAX_HOME_PHOTOS = 4;

    private final JsonStore store;
    private final FileStorage files;
    private final Rescues rescues;

    AdoptionService(JsonStore store, FileStorage files, Rescues rescues) {
        this.store = store;
        this.files = files;
        this.rescues = rescues;
    }

    // Checks the rules the annotations can't, saves the photos, stores the
    // application, and returns its new id. Everything is checked before any
    // file is written, so a rejected application leaves nothing behind.
    String submit(AdoptionRequest request) {
        Map<String, String> errors = new LinkedHashMap<>();

        int age = Period.between(request.birthDate(), LocalDate.now()).getYears();
        if (age < MIN_AGE || age >= 120) {
            errors.put("birthDate", "You must be at least " + MIN_AGE + " to adopt");
        }

        if ("I rent".equals(request.ownership()) && isBlank(request.landlordAllowsPets())) {
            errors.put("landlordAllowsPets", "Let us know if your landlord allows pets");
        }

        String animalSlug = isBlank(request.animalSlug()) ? null : request.animalSlug();
        if (animalSlug != null && rescues.find(animalSlug).isEmpty()) {
            errors.put("animalSlug", "Unknown animal");
        }

        MultipartFile idPhoto = request.idPhoto();
        if (idPhoto == null || idPhoto.isEmpty()) {
            errors.put("idPhoto", "A photo of your ID is required");
        }

        List<MultipartFile> homePhotos = request.homePhotos() == null
                ? List.of()
                : request.homePhotos().stream().filter(photo -> !photo.isEmpty()).toList();
        if (homePhotos.isEmpty() || homePhotos.size() > MAX_HOME_PHOTOS) {
            errors.put("homePhotos", "Add 1 to " + MAX_HOME_PHOTOS + " photos of your home");
        }

        if (!errors.isEmpty()) {
            throw ApiException.invalid(errors);
        }

        files.check("idPhoto", idPhoto);
        homePhotos.forEach(photo -> files.check("homePhotos", photo));

        String savedIdPhoto = files.save("idPhoto", idPhoto, PRIVATE_FOLDER);
        List<String> savedHomePhotos = new ArrayList<>();
        for (MultipartFile photo : homePhotos) {
            savedHomePhotos.add(files.save("homePhotos", photo, PRIVATE_FOLDER));
        }

        String id = UUID.randomUUID().toString();
        AdoptionApplication application = new AdoptionApplication(
                id,
                Instant.now().toString(),
                "Submitted",
                animalSlug,
                request.firstName(),
                request.lastName(),
                request.email(),
                request.phone(),
                request.birthDate().toString(),
                request.address(),
                request.city(),
                request.companion(),
                request.homeType(),
                request.ownership(),
                isBlank(request.landlordAllowsPets()) ? null : request.landlordAllowsPets(),
                request.adults(),
                request.children(),
                isBlank(request.otherPets()) ? null : request.otherPets(),
                request.livingArea(),
                request.hoursAlone(),
                request.experience(),
                request.reason(),
                request.referenceName(),
                request.referencePhone(),
                isBlank(request.vetReference()) ? null : request.vetReference(),
                request.homeVisitConsent(),
                request.returnPolicyConsent(),
                request.contactConsent(),
                savedIdPhoto,
                savedHomePhotos);

        store.append(FILE, AdoptionApplication.class, application);
        return id;
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
