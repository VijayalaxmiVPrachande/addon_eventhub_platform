package com.addon.event_management.dto;

import java.util.List;

public record ParticipantPageResponse(
        List<ParticipantSummaryResponse> content,
        int page,
        int size,
        long totalElements,
        int totalPages,
        long totalEventRegistrations,
        Long seatsRemaining,
        List<TicketResponse> ticketBreakdown,
        List<DailyCount> registrationsOverTime
) {
    public record DailyCount(String date, long count) {}
}
