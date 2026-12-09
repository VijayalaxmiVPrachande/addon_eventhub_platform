package com.addon.event_management.dto;

import java.time.LocalDateTime;
import java.util.List;

public record ParticipantDetailResponse(
        Long id,
        String registrationCode,
        String name,
        String email,
        String phone,
        String ticketCategory,
        LocalDateTime createdAt,
        List<AnswerItem> answers
) {
    public record AnswerItem(String label, String value) {}
}
