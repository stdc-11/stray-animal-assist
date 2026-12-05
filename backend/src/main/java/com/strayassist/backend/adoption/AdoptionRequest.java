package com.strayassist.backend.adoption;

import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.multipart.MultipartFile;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

// The adoption form as the frontend sends it (multipart/form-data).
// Field names match the form inputs exactly. The checkboxes arrive as "on".
// Rules that need more than one field or other data (minimum age, renter
// question, unknown animal, photo counts) are checked in AdoptionService.
record AdoptionRequest(
        String animalSlug,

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

        @NotNull(message = "Date of birth is required")
        @Past(message = "Enter a valid date of birth")
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
        LocalDate birthDate,

        @NotBlank(message = "Home address is required")
        @Size(max = 300, message = "Home address is too long")
        String address,

        @NotBlank(message = "City or town is required")
        @Size(max = 100, message = "City or town is too long")
        String city,

        @NotBlank(message = "Choose a companion type")
        @Pattern(regexp = "Dog|Cat|Not sure yet", message = "Choose a companion type")
        String companion,

        @NotBlank(message = "Choose a home type")
        @Pattern(regexp = "House|Apartment or condo|Townhouse|Other", message = "Choose a home type")
        String homeType,

        @NotBlank(message = "Choose an option")
        @Pattern(regexp = "I own it|I rent|I live with family", message = "Choose an option")
        String ownership,

        @Pattern(regexp = "Yes|No", message = "Choose Yes or No")
        String landlordAllowsPets,

        @NotNull(message = "Adults is required")
        @Min(value = 1, message = "Adults must be at least 1")
        @Max(value = 20, message = "Adults must be at most 20")
        Integer adults,

        @NotNull(message = "Children is required")
        @Min(value = 0, message = "Children must be at least 0")
        @Max(value = 20, message = "Children must be at most 20")
        Integer children,

        @Size(max = 500, message = "Too long")
        String otherPets,

        @NotBlank(message = "Choose where the animal will live")
        @Pattern(
                regexp = "Indoors|Indoors with yard access|Mostly outdoors",
                message = "Choose where the animal will live")
        String livingArea,

        @NotNull(message = "Hours alone is required")
        @Min(value = 0, message = "Hours alone must be at least 0")
        @Max(value = 24, message = "Hours alone must be at most 24")
        Integer hoursAlone,

        @NotBlank(message = "Experience is required")
        @Size(min = 10, max = 2000, message = "Please tell us a bit more (at least 10 characters)")
        String experience,

        @NotBlank(message = "Your reason is required")
        @Size(min = 10, max = 2000, message = "Please tell us a bit more (at least 10 characters)")
        String reason,

        @NotBlank(message = "Reference name is required")
        @Size(max = 120, message = "Reference name is too long")
        String referenceName,

        @NotBlank(message = "Phone number is required")
        @Pattern(regexp = "^[+0-9\\s()-]{7,20}$", message = "Enter a valid phone number")
        String referencePhone,

        @Size(max = 300, message = "Too long")
        String vetReference,

        @NotNull(message = "We need to be able to visit your home before adoption")
        @AssertTrue(message = "We need to be able to visit your home before adoption")
        Boolean homeVisitConsent,

        @NotNull(message = "Please agree to return the animal to us rather than rehome it")
        @AssertTrue(message = "Please agree to return the animal to us rather than rehome it")
        Boolean returnPolicyConsent,

        @NotNull(message = "Please agree so we can contact you")
        @AssertTrue(message = "Please agree so we can contact you")
        Boolean contactConsent,

        MultipartFile idPhoto,

        List<MultipartFile> homePhotos) {}
