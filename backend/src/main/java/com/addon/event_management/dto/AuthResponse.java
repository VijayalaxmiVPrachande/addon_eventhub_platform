package com.addon.event_management.dto;

public record AuthResponse(
        String token, Long id, String name, String email, String role, String logoUrl) {
}