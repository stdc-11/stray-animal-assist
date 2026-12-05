package com.strayassist.backend.common;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

// Saves uploaded photos to disk. Files are named with a random UUID and an extension chosen from the file's real content,
// never from the uploaded name, so a client can't pick the name or write outside the folder.
@Component
public class FileStorage {

    private static final long MAX_BYTES = 8L * 1024 * 1024;

    private static final Set<String> HEIF_BRANDS =
            Set.of("heic", "heix", "hevc", "hevx", "heim", "heis", "heif", "mif1", "msf1");

    private final Path uploadDir;

    // Upload folder comes from app.upload-dir, default ./uploads
    public FileStorage(@Value("${app.upload-dir:./uploads}") String uploadDir) {
        this.uploadDir = Path.of(uploadDir);
    }

    // Throws a 400 for the given form field if the file is empty, over 8 MB,
    // or not a JPG, PNG, WEBP, or HEIC/HEIF image. Returns the extension to use.
    public String check(String field, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw ApiException.invalid(Map.of(field, "The photo is empty"));
        }
        if (file.getSize() > MAX_BYTES) {
            throw ApiException.invalid(Map.of(field, "Each photo must be 8 MB or smaller"));
        }
        String extension = detectExtension(readHeader(file));
        if (extension == null) {
            throw ApiException.invalid(Map.of(field, "Use a JPG, PNG, WEBP, or HEIC photo"));
        }
        return extension;
    }

    // Saves the uploaded file inside the specified folder
    // and returns the relative path of the saved file.
    public String save(String field, MultipartFile file, String folder) {

        // Validate the folder name.
        if (folder.contains("..") || folder.contains("/") || folder.contains("\\")) {
            // Stop the upload if the folder name is invalid.
            throw new IllegalArgumentException("Invalid upload folder");
        }

        // Validate the uploaded file and determine its actual extension.
        //
        // The check() method likely checks the file's content/signature
        // instead of simply trusting the original filename.
        //
        // Example: "jpg", "png", "webp", or "heic".
        String extension = check(field, file);
        // Generate a unique filename using UUID.
        // This prevents uploaded files from easily overwriting other files with the same original filename.
        String name = UUID.randomUUID() + "." + extension;

        try {
            // Combine the main upload directory with the specified folder.
            //
            // Example:
            // uploadDir = /app/uploads
            // folder    = profile
            // Result    = /app/uploads/profile
            Path dir = uploadDir.resolve(folder);

            // Create the directory if it doesn't already exist.
            //
            // If the directory already exists, nothing happens.
            // It also creates missing parent directories when necessary.
            Files.createDirectories(dir);

            // Open an InputStream to read the uploaded file's contents.
            //
            // try-with-resources automatically closes the InputStream
            // after the operation finishes, even if an exception occurs.
            try (InputStream in = file.getInputStream()) {

                // Copy the uploaded file's contents into the destination.
                //
                // in = Source (uploaded file)
                // dir.resolve(name) = Destination (new file location)
                //
                // Example destination:
                // /app/uploads/profile/550e8400-....jpg
                Files.copy(in, dir.resolve(name));
            }

        } catch (IOException e) {

            // Convert the checked IOException into an unchecked exception.
            //
            // This allows the error to propagate without requiring
            // the calling method to declare or catch IOException.
            throw new UncheckedIOException(e);
        }

        // Return the relative path of the saved file.
        return folder + "/" + name;
    }

    private byte[] readHeader(MultipartFile file) {
        try (InputStream in = file.getInputStream()) {
            return in.readNBytes(12);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    // Detects the image file extension by checking its binary signature (magic bytes).
    // Returns the detected extension (jpg, png, webp, heic), or null if unsupported.
    private String detectExtension(byte[] h) {

        // JPEG files start with the following 3 bytes:
        // FF D8 FF
        //
        // h.length >= 3 ensures that the byte array contains
        // at least 3 bytes before accessing h[0], h[1], and h[2].
        if (h.length >= 3
                && (h[0] & 0xFF) == 0xFF
                && (h[1] & 0xFF) == 0xD8
                && (h[2] & 0xFF) == 0xFF) {

            // The file has a JPEG signature.
            return "jpg";
        }

        // PNG files start with the following 4 bytes:
        // 89 50 4E 47
        //
        // 0x89 is a hexadecimal value.
        // P, N, and G are ASCII characters.
        if (h.length >= 4
                && (h[0] & 0xFF) == 0x89
                && h[1] == 'P'
                && h[2] == 'N'
                && h[3] == 'G') {

            // The file has a PNG signature.
            return "png";
        }

        // WebP files use the RIFF container format.
        //
        // The first 4 bytes must contain "RIFF".
        // Bytes 4-7 contain the file size.
        // Bytes 8-11 must contain "WEBP".
        //
        // h.length >= 12 ensures all 12 bytes are available.
        if (h.length >= 12
                && ascii(h, 0).equals("RIFF")
                && ascii(h, 8).equals("WEBP")) {

            // The file has a WebP signature.
            return "webp";
        }

        // HEIC/HEIF files use the ISO Base Media File Format.
        //
        // Bytes 4-7 must contain "ftyp" (file type identifier).
        // Bytes 8-11 contain the major brand.
        //
        // HEIF_BRANDS contains the recognized HEIF-related brands.
        if (h.length >= 12
                && ascii(h, 4).equals("ftyp")
                && HEIF_BRANDS.contains(ascii(h, 8))) {

            // The file has a recognized HEIF-family signature.
            return "heic";
        }

        // None of the supported image signatures matched.
        // Return null to indicate an unsupported or unknown format.
        return null;
    }


    // Converts 4 bytes from the given byte array into an ASCII string.
    //
    // bytes  = Original byte array.
    // offset = Starting position from which to read.
    // 4      = Number of bytes to read.
    // US_ASCII = Character encoding used for conversion.
    private String ascii(byte[] bytes, int offset) {
        return new String(
                bytes,
                offset,
                4,
                StandardCharsets.US_ASCII
        );
    }
}
