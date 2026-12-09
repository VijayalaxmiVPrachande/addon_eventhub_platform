package com.addon.event_management.dto;

import java.time.LocalDateTime;

public record ParticipantSummaryResponse(
        Long id,
        String registrationCode,
        String name,
        String email,
        String phone,
        String ticketCategory,
        LocalDateTime createdAt
) {
}
