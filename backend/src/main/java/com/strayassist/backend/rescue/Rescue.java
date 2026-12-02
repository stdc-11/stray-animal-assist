package com.strayassist.backend.rescue;
import java.util.*;

public record Rescue(
        String slug,
        String name,
        String type,
        String age,
        String gender,
        String shelter,
        String personality,
        List<String> goodWith,
        String status,
        List<String> photos
) {}
