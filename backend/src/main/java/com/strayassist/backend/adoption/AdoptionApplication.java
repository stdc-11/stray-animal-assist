package com.strayassist.backend.adoption;

import java.util.List;

// One saved adoption application (a line in data/adoption-applications.json).
//   id, createdAt, and status are set by the server, never by the client.
//   status:     "Submitted" | "Under Review" | "Approved" | "Rejected"
//   animalSlug: the rescue applied for, or null for a general application
//   birthDate:  ISO date, e.g. "2000-05-20"
//   idPhoto and homePhotos: stored paths like "private/<uuid>.jpg" (never public)
record AdoptionApplication(
        String id,
        String createdAt,
        String status,
        String animalSlug,
        String firstName,
        String lastName,
        String email,
        String phone,
        String birthDate,
        String address,
        String city,
        String companion,
        String homeType,
        String ownership,
        String landlordAllowsPets,
        int adults,
        int children,
        String otherPets,
        String livingArea,
        int hoursAlone,
        String experience,
        String reason,
        String referenceName,
        String referencePhone,
        String vetReference,
        boolean homeVisitConsent,
        boolean returnPolicyConsent,
        boolean contactConsent,
        String idPhoto,
        List<String> homePhotos) {}
