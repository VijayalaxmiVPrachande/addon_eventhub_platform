package com.addon.event_management.dto;

import jakarta.validation.constraints.Min;

import java.time.LocalDateTime;

public record RegistrationSettingsRequest(
        LocalDateTime registrationStart,
        LocalDateTime registrationEnd,
        @Min(value = 1, message = "Maximum registrations must be at least 1") Integer maxRegistrations) {
}