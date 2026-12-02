package com.strayassist.backend.rescue;

import java.util.*;

import org.springframework.stereotype.Component;
import com.strayassist.backend.commons.JsonStore;

@Component
public class Rescues {

    private static final String FILE = "rescues.json";
    private final JsonStore STORE;

    public Rescues(JsonStore store) {
        this.STORE = store;
    }

    public List<Rescue> all() {
        return STORE.readAll(FILE, Rescue.class);
    }

    // Returns the rescues that match every filter given. A null or blank
    // filter is ignored, and matching ignores upper/lower case.
    public List<Rescue> search(String shelter, String type, String gender, String status) {
        return all().stream()
                .filter(rescue -> matches(shelter, rescue.shelter()))
                .filter(rescue -> matches(type, rescue.type()))
                .filter(rescue -> matches(gender, rescue.gender()))
                .filter(rescue -> matches(status, rescue.status()))
                .toList();
    }

    public Optional<Rescue> find(String slug) {
        return all().stream()
                .filter(rescue -> rescue.slug().equals(slug))
                .findFirst();
    }

    private boolean matches(String filter, String value) {
        return filter == null || filter.isBlank() || filter.equalsIgnoreCase(value);
    }
}