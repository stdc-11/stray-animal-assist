package com.strayassist.backend.shelter;

public record Shelter(
        String slug,
        String name,
        String location,
        String mapQuery,
        double lat,
        double lng,
        String description,
        String about
) {}
