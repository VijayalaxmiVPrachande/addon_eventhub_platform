package com.addon.event_management.dto;

import java.time.LocalDate;
import java.time.LocalTime;

import com.addon.event_management.entity.EventMode;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record EventRequest(
        @NotBlank(message = "Event name is required") @Size(max = 150, message = "Name must be at most 150 characters") String name,

        @NotBlank(message = "Description is required") @Size(max = 5000, message = "Description must be at most 5000 characters") String description,

        @NotBlank(message = "Category is required") @Size(max = 60, message = "Category must be at most 60 characters") String category,

        @NotNull(message = "Event date is required") LocalDate eventDate,

        @NotNull(message = "Start time is required") LocalTime startTime,

        @NotNull(message = "End time is required") LocalTime endTime,

        @NotNull(message = "Mode (ONLINE or OFFLINE) is required") EventMode mode,

        @NotBlank(message = "Venue or meeting link is required") @Size(max = 255, message = "Venue must be at most 255 characters") String venue,

        @NotBlank(message = "Organizer name is required") @Size(max = 150, message = "Organizer name must be at most 150 characters") String organizerName,

        @NotBlank(message = "Contact email is required") @Email(message = "Invalid contact email") String contactEmail,

        @NotBlank(message = "Contact phone is required") @Pattern(regexp = "^\\+?[0-9]{10,15}$", message = "Phone must be 10-15 digits") String contactPhone) {
}