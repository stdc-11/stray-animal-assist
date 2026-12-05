package com.strayassist.backend.report;

import java.util.List;

// One saved stray report (a line in data/stray-reports.json).
// id, createdAt, and status are set by the server, never by the client.
//   status:    "New" | "In Progress" | "Resolved"
//   latitude and longitude: null when the reporter didn't share a location pin
//   photos:    stored paths like "private/<uuid>.jpg" (never public), may be empty
record StrayReport(
        String id,
        String createdAt,
        String status,
        String animalType,
        int animalCount,
        List<String> conditions,
        String urgency,
        String details,
        String locationText,
        Double latitude,
        Double longitude,
        String stillThere,
        String firstName,
        String lastName,
        String email,
        String phone,
        boolean contactConsent,
        List<String> photos) {}
