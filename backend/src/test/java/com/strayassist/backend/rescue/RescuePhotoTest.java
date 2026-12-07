package com.strayassist.backend.rescue;

import static org.junit.jupiter.api.Assertions.assertTrue;

import java.awt.image.BufferedImage;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Stream;

import javax.imageio.ImageIO;

import org.junit.jupiter.api.Test;

class RescuePhotosTest {

    private static final Path PHOTOS = Path.of("src/main/resources/photos");
    private static final Path SEED = Path.of("src/main/resources/seed/rescues.json");

    private static final int MIN_WIDTH = 800;
    private static final int MIN_HEIGHT = 600;
    private static final int MAX_WIDTH = 2000;
    private static final long MAX_BYTES = 5L * 1024 * 1024; // 2 megabytes

    @Test
    void everyPhotoListedInTheSeedFileExists() throws IOException {
        Matcher urls = Pattern.compile("/api/photos/([A-Za-z0-9._-]+)").matcher(Files.readString(SEED));
        List<String> missing = new ArrayList<>();
        while (urls.find()) {
            if (!Files.exists(PHOTOS.resolve(urls.group(1)))) {
                missing.add(urls.group(1));
            }
        }
        assertTrue(missing.isEmpty(), "Add these files to src/main/resources/photos/: " + missing);
    }

    @Test
    void photosMeetTheSizeSpec() throws IOException {
        if (!Files.isDirectory(PHOTOS)) {
            return;
        }
        List<String> problems = new ArrayList<>();
        try (Stream<Path> files = Files.list(PHOTOS)) {
            for (Path file : files.filter(Files::isRegularFile).sorted().toList()) {
                String name = file.getFileName().toString();
                if (name.startsWith(".")) {
                    continue;
                }
                String lower = name.toLowerCase();
                if (!lower.endsWith(".jpg") && !lower.endsWith(".jpeg") && !lower.endsWith(".png")) {
                    problems.add(name + ": use a JPG or PNG");
                    continue;
                }
                if (Files.size(file) > MAX_BYTES) {
                    problems.add(name + ": over " + MAX_BYTES / 1024 + " KB (" + Files.size(file) / 1024 + " KB)");
                }
                BufferedImage image = ImageIO.read(file.toFile());
                if (image == null) {
                    problems.add(name + ": not a readable image");
                } else if (image.getWidth() < MIN_WIDTH || image.getHeight() < MIN_HEIGHT) {
                    problems.add(name + ": too small (" + image.getWidth() + "x" + image.getHeight()
                            + "), needs at least " + MIN_WIDTH + "x" + MIN_HEIGHT);
                } else if (image.getWidth() > MAX_WIDTH) {
                    problems.add(name + ": too wide (" + image.getWidth() + " px), resize to " + MAX_WIDTH
                            + " px or less");
                }
            }
        }
        assertTrue(problems.isEmpty(), String.join("\n", problems));
    }
}
