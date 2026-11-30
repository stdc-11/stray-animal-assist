package com.strayassist.backend.commons.exceptions;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.ConstraintViolationException;
import java.util.LinkedHashMap;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

// One place that turns every exception into a JSON error response.
// @RestControllerAdvice applies it to all controllers.
//
// Extending ResponseEntityExceptionHandler gives us ready-made handling for
// the usual Spring MVC failures (wrong method 405, wrong content type 415,
// malformed JSON 400, unknown route 404, missing params)
//
// Every response is a ProblemDetail (RFC 9457, application/problem+json):
// { "type", "title", "status", "detail", ... }
// and validation errors add a "fields" map the frontend can show per input.

@RestControllerAdvice
public class ApiExceptionHandler extends ResponseEntityExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(ApiExceptionHandler.class);

    // Errors that are thrown (not found, bad photo type, unknown slug...).
    // Uses the status and message from the exception, and adds "fields"
    // only when there are any.
    @ExceptionHandler(ApiException.class)
    public ProblemDetail handleApi(ApiException ex) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(ex.getStatus(), ex.getMessage());
        if (!ex.getFields().isEmpty()) {
            problem.setProperty("fields", ex.getFields());
        }
        return problem;
    }

    // Validation failures on @Validated method/path/query parameters.
    // Builds the same { fields } map as the body validation below.
    // Property paths look like "method.param", so we keep only the last part.
    @ExceptionHandler(ConstraintViolationException.class)
    public ProblemDetail handleConstraintViolation(ConstraintViolationException ex) {
        Map<String, String> fields = new LinkedHashMap<>();
        for (ConstraintViolation<?> violation : ex.getConstraintViolations()) {
            String path = violation.getPropertyPath().toString();
            fields.putIfAbsent(path.substring(path.lastIndexOf('.') + 1), violation.getMessage());
        }
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Validation failed");
        problem.setProperty("fields", fields);
        return problem;
    }

    // Safety net for anything not handled above (bugs, IO failures...).
    // Logs the full stack trace for us, but sends the client a generic
    // message so internal details (paths, class names) never leak.
    @ExceptionHandler(Exception.class)
    public ProblemDetail handleUnexpected(Exception ex) {
        log.error("Unhandled exception", ex);
        return ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR, "Something went wrong");
    }

    // Overrides the base class behavior for @Valid failures on request
    // bodies and multipart form objects. The default response has no
    // per-field info, so we collect each field's first error message into
    // "fields" (keyed by field name) and return it as a 400.
    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            MethodArgumentNotValidException ex,
            HttpHeaders headers,
            HttpStatusCode status,
            WebRequest request) {
        Map<String, String> fields = new LinkedHashMap<>();
        for (FieldError error : ex.getBindingResult().getFieldErrors()) {
            fields.putIfAbsent(error.getField(), error.getDefaultMessage());
        }
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Validation failed");
        problem.setProperty("fields", fields);
        return handleExceptionInternal(ex, problem, headers, HttpStatus.BAD_REQUEST, request);
    }
}
