package com.strayassist.backend;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.stream.Stream;

import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

// Base class for the API tests. Runs the whole app against temporary data
// and upload folders. The seed files are copied into the temp data folder on
// startup, exactly like a first boot.
@SpringBootTest
public abstract class ApiTestSupport {

    private static final Path DATA_DIR = tempDir("stray-test-data");
    private static final Path UPLOAD_DIR = tempDir("stray-test-uploads");

    @Autowired
    private WebApplicationContext context;

    protected MockMvc mockMvc;

    @DynamicPropertySource
    static void properties(DynamicPropertyRegistry registry) {
        registry.add("app.data-dir", DATA_DIR::toString);
        registry.add("app.upload-dir", UPLOAD_DIR::toString);
    }

    @BeforeEach
    void setUpMockMvc() {
        mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    // The first bytes of a PNG file. FileStorage only looks at the header,
    // so this is enough to count as a real image in tests.
    protected static byte[] png() {
        return new byte[] {
            (byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x00
        };
    }

    protected static String savedData(String fileName) {
        try {
            Path file = DATA_DIR.resolve(fileName);
            return Files.exists(file) ? Files.readString(file) : "";
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    protected static long savedPhotoCount() {
        Path folder = UPLOAD_DIR.resolve("private");
        if (!Files.exists(folder)) {
            return 0;
        }
        try (Stream<Path> files = Files.list(folder)) {
            return files.count();
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    private static Path tempDir(String prefix) {
        try {
            return Files.createTempDirectory(prefix);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }
}
