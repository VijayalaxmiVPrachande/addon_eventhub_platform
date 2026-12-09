package com.addon.event_management.dto;

import java.util.List;

public record DashboardResponse(
        long totalEvents, long activeEvents, long totalRegistrations,
        List<EventResponse> upcomingEvents, List<EventResponse> pastEvents,
        List<RecentRegistration> recentRegistrations) {
}