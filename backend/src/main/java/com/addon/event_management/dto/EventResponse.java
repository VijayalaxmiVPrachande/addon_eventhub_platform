package com.addon.event_management.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

import com.addon.event_management.entity.EventMode;
import com.addon.event_management.entity.EventStatus;

public record EventResponse(
        Long id, String name, String slug, String description, String category,
        LocalDate eventDate, LocalTime startTime, LocalTime endTime,
        EventMode mode, String venue, String organizerName,
        String contactEmail, String contactPhone,
        String bannerUrl, String logoUrl,
        EventStatus status, boolean takenDown, String takedownReason,
        boolean registrationClosed, long registrationCount, LocalDateTime createdAt) {
}