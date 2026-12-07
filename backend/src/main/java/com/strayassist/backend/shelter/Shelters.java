package com.strayassist.backend.shelter;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Component;

import com.strayassist.backend.common.JsonStore;

@Component
public class Shelters {

    private static final String FILE = "shelters.json";
    private final JsonStore store;

    public Shelters(JsonStore store) {
        this.store = store;
    }

    public List<Shelter> all() {
        return store.readAll(FILE, Shelter.class);
    }

    public Optional<Shelter> find(String slug) {
        return all().stream()
                .filter(shelter -> shelter.slug().equals(slug))
                .findFirst();
    }
}
