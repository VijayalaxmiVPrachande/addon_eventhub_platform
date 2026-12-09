package com.addon.event_management.dto;

import com.addon.event_management.entity.EventMode;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

public record RegistrationConfirmationResponse(
        String registrationCode,
        String eventName,
        String eventSlug,
        LocalDate eventDate,
        LocalTime startTime,
        LocalTime endTime,
        EventMode mode,
        String venue,
        String ticketCategory,
        String attendeeName,
        String attendeeEmail,
        LocalDateTime registeredAt
) {
}
