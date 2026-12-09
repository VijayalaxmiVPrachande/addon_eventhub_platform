package com.addon.event_management.dto;

import java.time.LocalDateTime;

public record RecentRegistration(
        Long id, String name, String email, String eventName,
        String registrationCode, LocalDateTime createdAt) {
}