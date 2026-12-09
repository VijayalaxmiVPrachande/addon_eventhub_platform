package com.addon.event_management.controller;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.addon.event_management.dto.RegistrationSettingsRequest;
import com.addon.event_management.dto.TicketRequest;
import com.addon.event_management.dto.TicketingResponse;
import com.addon.event_management.security.AuthUser;
import com.addon.event_management.service.TicketService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/events/{eventId}")
@PreAuthorize("hasRole('ORG')")
@RequiredArgsConstructor
public class TicketController {

    private final TicketService ticketService;

    @GetMapping("/ticketing")
    public TicketingResponse get(@AuthenticationPrincipal AuthUser user, @PathVariable Long eventId) {
        return ticketService.get(user.id(), eventId);
    }

    @PutMapping("/ticketing/settings")
    public TicketingResponse saveSettings(@AuthenticationPrincipal AuthUser user, @PathVariable Long eventId,
            @Valid @RequestBody RegistrationSettingsRequest request) {
        return ticketService.saveSettings(user.id(), eventId, request);
    }

    @PostMapping("/tickets")
    @ResponseStatus(HttpStatus.CREATED)
    public TicketingResponse create(@AuthenticationPrincipal AuthUser user, @PathVariable Long eventId,
            @Valid @RequestBody TicketRequest request) {
        return ticketService.createTicket(user.id(), eventId, request);
    }

    @PutMapping("/tickets/{ticketId}")
    public TicketingResponse update(@AuthenticationPrincipal AuthUser user, @PathVariable Long eventId,
            @PathVariable Long ticketId, @Valid @RequestBody TicketRequest request) {
        return ticketService.updateTicket(user.id(), eventId, ticketId, request);
    }

    @DeleteMapping("/tickets/{ticketId}")
    public TicketingResponse delete(@AuthenticationPrincipal AuthUser user, @PathVariable Long eventId,
            @PathVariable Long ticketId) {
        return ticketService.deleteTicket(user.id(), eventId, ticketId);
    }
}