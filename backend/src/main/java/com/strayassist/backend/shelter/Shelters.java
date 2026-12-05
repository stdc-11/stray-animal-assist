package com.strayassist.backend.shelter;

import java.util.*;

import org.springframework.stereotype.Component;
import com.strayassist.backend.common.JsonStore;

@Component
public class Shelters {

    private static final String FILE = "shelters.json";
    private final JsonStore STORE;

    public Shelters(JsonStore store) {
        this.STORE = store;
    }

    public List<Shelter> all() {
        return STORE.readAll(FILE, Shelter.class);
    }

    public Optional<Shelter> find(String slug) {
        return all().stream()
                .filter(shelter -> shelter.slug().equals(slug))
                .findFirst();
    }
}
