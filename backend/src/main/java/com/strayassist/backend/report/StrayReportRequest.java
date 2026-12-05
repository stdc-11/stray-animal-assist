package com.strayassist.backend.report;

import java.util.List;

import org.springframework.web.multipart.MultipartFile;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

// The stray report form as the frontend sends it (multipart/form-data).
// Field names match the form inputs exactly. conditions repeats once per
// ticked box, and contactConsent arrives as "on".
// Which conditions are allowed, the latitude/longitude pair, and the photo
// count are checked in StrayReportService.
record StrayReportRequest(
        @NotBlank(message = "Choose the kind of animal")
        @Pattern(regexp = "Dog|Cat|Other", message = "Choose the kind of animal")
        String animalType,

        @NotNull(message = "Number of animals is required")
        @Min(value = 1, message = "Number of animals must be at least 1")
        @Max(value = 50, message = "Number of animals must be at most 50")
        Integer animalCount,

        @NotEmpty(message = "Pick at least one")
        List<String> conditions,

        @NotBlank(message = "Choose how urgent it is")
        @Pattern(
                regexp = "Emergency \u2014 needs help now|Soon \u2014 within a day or two|Not urgent",
                message = "Choose how urgent it is")
        String urgency,

        @NotBlank(message = "Details are required")
        @Size(min = 10, max = 2000, message = "Please tell us a bit more (at least 10 characters)")
        String details,

        @NotBlank(message = "Location is required")
        @Size(max = 300, message = "Location is too long")
        String locationText,

        @DecimalMin(value = "-90", message = "Latitude must be between -90 and 90")
        @DecimalMax(value = "90", message = "Latitude must be between -90 and 90")
        Double latitude,

        @DecimalMin(value = "-180", message = "Longitude must be between -180 and 180")
        @DecimalMax(value = "180", message = "Longitude must be between -180 and 180")
        Double longitude,

        @NotBlank(message = "Choose an option")
        @Pattern(regexp = "Yes, still there|No, it moved|Not sure", message = "Choose an option")
        String stillThere,

        @NotBlank(message = "First name is required")
        @Size(max = 80, message = "First name is too long")
        String firstName,

        @NotBlank(message = "Last name is required")
        @Size(max = 80, message = "Last name is too long")
        String lastName,

        @NotBlank(message = "Email is required")
        @Email(message = "Enter a valid email address")
        @Size(max = 255, message = "Email is too long")
        String email,

        @NotBlank(message = "Phone number is required")
        @Pattern(regexp = "^[+0-9\\s()-]{7,20}$", message = "Enter a valid phone number")
        String phone,

        @NotNull(message = "Please agree so we can contact you")
        @AssertTrue(message = "Please agree so we can contact you")
        Boolean contactConsent,

        List<MultipartFile> animalPhotos) {}
