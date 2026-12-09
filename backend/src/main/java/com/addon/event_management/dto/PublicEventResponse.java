package com.addon.event_management.dto;

import com.addon.event_management.entity.EventMode;
import com.addon.event_management.entity.EventStatus;
import com.addon.event_management.entity.RegistrationState;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

public record PublicEventResponse(
        Long id,
        String name,
        String slug,
        String description,
        String category,
        LocalDate eventDate,
        LocalTime startTime,
        LocalTime endTime,
        EventMode mode,
        String venue,
        String organizerName,
        String contactEmail,
        String contactPhone,
        String organizationName,
        String organizationLogoUrl,
        EventStatus status,
        PageSettingsResponse pageSettings,
        List<SectionResponse> sections,
        List<FormFieldResponse> formFields,
        List<TicketResponse> tickets,
        Long seatsRemaining,
        LocalDateTime registrationStart,
        LocalDateTime registrationEnd,
        RegistrationState registrationState
) {
}
