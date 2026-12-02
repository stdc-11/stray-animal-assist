package com.strayassist.backend.commons;

import java.util.Map;
import org.springframework.http.HttpStatus;

public class ApiException extends RuntimeException {
    private final HttpStatus status;

    // Per-field messages, keyed by the frontend field name. Empty when the
    // error isn't about specific form fields.
    private final Map<String, String> fields;

    public ApiException(
            HttpStatus status,
            String message,
            Map<String, String> fields
    )
    {
        super(message);
        this.status = status;
        this.fields = fields == null ? Map.of() : fields;
    }

    // 404, e.g. ApiException.notFound("Rescue not found")
    public static ApiException notFound(String message) {
        return new ApiException(HttpStatus.NOT_FOUND, message, null);
    }

    // 400 with a single message, e.g. an unsupported photo type
    public static ApiException badRequest(String message) {
        return new ApiException(HttpStatus.BAD_REQUEST, message, null);
    }

    // 400 with messages for specific fields, e.g. Map.of("rescueSlug", "Unknown animal")
    public static ApiException invalid(Map<String, String> fields) {
        return new ApiException(HttpStatus.BAD_REQUEST, "Validation failed", fields);
    }

    public HttpStatus getStatus() {
        return status;
    }

    public Map<String, String> getFields() {
        return fields;
    }
}
