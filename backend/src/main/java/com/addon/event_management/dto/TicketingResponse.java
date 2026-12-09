package com.addon.event_management.dto;

import java.time.LocalDateTime;
import java.util.List;

public record TicketingResponse(
        LocalDateTime registrationStart, LocalDateTime registrationEnd,
        Integer maxRegistrations, long totalRegistrations, Long seatsRemaining,
        List<TicketResponse> tickets) {
}