package com.strayassist.backend.common;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.json.JsonMapper;

class JsonStoreAndSeedTest {

    // Lightweight test record so this test doesn't depend on domain model changes.
    record TestEntry(String id, String name) {}

    // JUnit creates an isolated temp directory per test and deletes it afterward.
    @TempDir
    Path tempDir;

    private JsonStore store;
    private JsonSeedInitializer initializer;

    @BeforeEach
    void setUp() {
        // Real Jackson 3 ObjectMapper + both classes pointed at tempDir.
        ObjectMapper mapper = JsonMapper.builder().build();
        store = new JsonStore(mapper, tempDir.toString());
        initializer = new JsonSeedInitializer(tempDir.toString());
    }

    @Test
    void readAll_returnsEmptyList_whenFileDoesNotExistYet() {
        List<TestEntry> entries = store.readAll("missing.json", TestEntry.class);

        assertNotNull(entries);
        assertTrue(entries.isEmpty());
    }

    @Test
    void appendAndReadAll_roundTripsRecordsCleanly() {
        TestEntry first = new TestEntry("1", "Bantay");
        TestEntry second = new TestEntry("2", "Muning");

        store.append("entries.json", TestEntry.class, first);
        store.append("entries.json", TestEntry.class, second);

        List<TestEntry> saved = store.readAll("entries.json", TestEntry.class);

        // Confirms both items persisted in order and the .tmp file was cleaned up.
        assertEquals(List.of(first, second), saved);
        assertFalse(Files.exists(tempDir.resolve("entries.json.tmp")));
    }

    @Test
    void seed_copiesClasspathFilesOnce_andNeverOverwritesExistingData() throws Exception {
        // First startup: copies shelters.json and rescues.json from src/main/resources/seed/
        initializer.seed();

        Path sheltersFile = tempDir.resolve("shelters.json");
        Path rescuesFile = tempDir.resolve("rescues.json");
        assertTrue(Files.exists(sheltersFile));
        assertTrue(Files.exists(rescuesFile));

        // Simulate user edits on disk.
        String customContent = "[{\"id\":\"custom-1\",\"name\":\"Edited\"}]";
        Files.writeString(rescuesFile, customContent);

        // Second startup: must skip existing files so user edits aren't overwritten.
        initializer.seed();

        assertEquals(customContent, Files.readString(rescuesFile));
    }
}
