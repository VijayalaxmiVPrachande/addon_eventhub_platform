package com.addon.event_management.dto;

public record TicketResponse(Long id, String name, int quantity, long registered, long remaining) {
}