package com.strayassist.backend.commons;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.locks.ReentrantReadWriteLock;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import tools.jackson.databind.ObjectMapper;

// Reads and writes the JSON list files in the data folder.
// Features call it by file name and record type.
//
// store.readAll("rescues.json", Rescue.class)
// store.append("volunteers.json", VolunteerSignup.class, signup)
@Component
public class JsonStore {

    private final ObjectMapper MAPPER;
    private final Path DATA_DIR;

    // One lock for all files: many reads can run at once, but a write
    // waits for everyone and blocks others, so two submissions at the same
    // time can't overwrite each other.
    private final ReentrantReadWriteLock lock = new ReentrantReadWriteLock();

    // Data folder comes from app.data-dir, default ./data (relative to where
    // the app is started).
    public JsonStore(
            ObjectMapper mapper,
            @Value("${app.data-dir:./data}") String dataDir
    )
    {
        this.MAPPER = mapper;
        this.DATA_DIR = Path.of(dataDir);
    }

    // Returns every item in the file. Safe to call from many requests at once.
    public <T> List<T> readAll(String fileName, Class<T> type) {
        lock.readLock().lock();
        try {
            return read(fileName, type);
        } finally {
            lock.readLock().unlock();
        }
    }

    // Adds one item to the end of the file. Used by the form endpoints.
    // Read, add, and write happen under one write lock so no entry is lost.
    public <T> void append(
            String fileName,
            Class<T> type,
            T item
    )
    {
        lock.writeLock().lock();
        try {
            List<T> items = read(fileName, type);
            items.add(item);
            write(fileName, items);
        } finally {
            lock.writeLock().unlock();
        }
    }

    // Loads the file as a list of the given type. A missing or empty file
    // counts as an empty list, so submission files don't have to exist
    // before the first submit. Callers must already hold a lock.
    private <T> List<T> read(
            String fileName,
            Class<T> type
    )
    {
        Path file = DATA_DIR.resolve(fileName);
        if (!Files.exists(file) || file.toFile().length() == 0) return new ArrayList<>();
        return MAPPER.readValue(
                file.toFile(),
                MAPPER.getTypeFactory().constructCollectionType(ArrayList.class, type));
    }

    // Saves the whole list as pretty-printed JSON. Writes to a .tmp file
    // first and then renames it over the real one, so a crash halfway
    // through can't leave a broken file. Callers must hold the write lock.
    private <T> void write(String fileName, List<T> items) {
        try {
            Files.createDirectories(DATA_DIR);
            Path target = DATA_DIR.resolve(fileName);
            Path temp = DATA_DIR.resolve(fileName + ".tmp");
            MAPPER.writerWithDefaultPrettyPrinter().writeValue(temp.toFile(), items);
            Files.move(temp, target, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }
}
