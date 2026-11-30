package com.strayassist.backend.commons;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import jakarta.annotation.PostConstruct;

// Runs once when the app starts and gives the data folder its starting
// content. Only the read-only files are seeded here. Submission files
// (volunteers, donations, ...) are created by JsonStore on the first submit.
@Component
public class JsonSeedInitializer {

    // Files under src/main/resources/seed/ that get copied into data/.
    private static final List<String> SEED_FILES = List.of("shelters.json", "rescues.json");

    private final Path dataDir;

    // Same property JsonStore uses, so both always point at the same folder.
    public JsonSeedInitializer(@Value("${app.data-dir:./data}") String dataDir) {
        this.dataDir = Path.of(dataDir);
    }

    // Copies each seed file into data/ only if it isn't there yet, so
    // existing data is never overwritten. To reset the demo, delete the file
    // in data/ and restart. @PostConstruct makes this run during startup,
    // before the first request can arrive.
    @PostConstruct
    void seed() {
        try {
            Files.createDirectories(dataDir);
            for (String name : SEED_FILES) {
                Path target = dataDir.resolve(name);
                if (Files.exists(target)) {
                    continue;
                }
                try (InputStream in = new ClassPathResource("seed/" + name).getInputStream()) {
                    Files.copy(in, target);
                }
            }
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }
}