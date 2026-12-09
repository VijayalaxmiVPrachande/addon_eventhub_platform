package com.addon.event_management.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.addon.event_management.dto.RegistrationSettingsRequest;
import com.addon.event_management.dto.TicketRequest;
import com.addon.event_management.dto.TicketResponse;
import com.addon.event_management.dto.TicketingResponse;
import com.addon.event_management.entity.Event;
import com.addon.event_management.entity.TicketCategory;
import com.addon.event_management.exception.ApiException;
import com.addon.event_management.repository.EventRepository;
import com.addon.event_management.repository.RegistrationRepository;
import com.addon.event_management.repository.TicketCategoryRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TicketService {

    private static final int MAX_CATEGORIES = 10;

    private final EventService eventService;
    private final EventRepository eventRepository;
    private final TicketCategoryRepository ticketRepository;
    private final RegistrationRepository registrationRepository;

    @Transactional(readOnly = true)
    public TicketingResponse get(Long orgId, Long eventId) {
        return build(eventService.findOwned(orgId, eventId));
    }

    @Transactional
    public TicketingResponse saveSettings(Long orgId, Long eventId, RegistrationSettingsRequest req) {
        Event event = eventService.findOwned(orgId, eventId);
        if (req.registrationStart() != null && req.registrationEnd() != null
                && !req.registrationEnd().isAfter(req.registrationStart())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Registration end must be after registration start");
        }
        long total = registrationRepository.countByEvent_Id(eventId);
        if (req.maxRegistrations() != null && req.maxRegistrations() < total) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Maximum cannot be lower than the " + total + " registrations already received");
        }
        event.setRegistrationStart(req.registrationStart());
        event.setRegistrationEnd(req.registrationEnd());
        event.setMaxRegistrations(req.maxRegistrations());
        eventRepository.save(event);
        return build(event);
    }

    @Transactional
    public TicketingResponse createTicket(Long orgId, Long eventId, TicketRequest req) {
        Event event = eventService.findOwned(orgId, eventId);
        List<TicketCategory> existing = ticketRepository.findByEvent_IdOrderByIdAsc(eventId);
        if (existing.size() >= MAX_CATEGORIES) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "You can create at most " + MAX_CATEGORIES + " ticket categories");
        }
        String name = req.name().trim();
        requireUniqueName(existing, name, null);

        TicketCategory ticket = new TicketCategory();
        ticket.setEvent(event);
        ticket.setName(name);
        ticket.setQuantity(req.quantity());
        ticketRepository.save(ticket);
        return build(event);
    }

    @Transactional
    public TicketingResponse updateTicket(Long orgId, Long eventId, Long ticketId, TicketRequest req) {
        Event event = eventService.findOwned(orgId, eventId);
        TicketCategory ticket = ticketRepository.findByIdAndEvent_Id(ticketId, eventId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Ticket category not found"));
        String name = req.name().trim();
        requireUniqueName(ticketRepository.findByEvent_IdOrderByIdAsc(eventId), name, ticketId);

        long registered = registrationRepository.countByTicketCategory_Id(ticketId);
        if (req.quantity() < registered) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Quantity cannot be lower than the " + registered + " registrations already received");
        }
        ticket.setName(name);
        ticket.setQuantity(req.quantity());
        ticketRepository.save(ticket);
        return build(event);
    }

    @Transactional
    public TicketingResponse deleteTicket(Long orgId, Long eventId, Long ticketId) {
        Event event = eventService.findOwned(orgId, eventId);
        TicketCategory ticket = ticketRepository.findByIdAndEvent_Id(ticketId, eventId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Ticket category not found"));
        if (registrationRepository.countByTicketCategory_Id(ticketId) > 0) {
            throw new ApiException(HttpStatus.CONFLICT,
                    "This ticket category already has registrations and cannot be deleted");
        }
        ticketRepository.delete(ticket);
        return build(event);
    }

    // ---- helpers ----

    private void requireUniqueName(List<TicketCategory> existing, String name, Long ignoreId) {
        boolean taken = existing.stream()
                .anyMatch(t -> !t.getId().equals(ignoreId) && t.getName().equalsIgnoreCase(name));
        if (taken) {
            throw new ApiException(HttpStatus.CONFLICT, "A ticket category with this name already exists");
        }
    }

    private TicketResponse toResponse(TicketCategory t) {
        long registered = registrationRepository.countByTicketCategory_Id(t.getId());
        return new TicketResponse(t.getId(), t.getName(), t.getQuantity(), registered,
                Math.max(0L, t.getQuantity() - registered));
    }

    private TicketingResponse build(Event e) {
        List<TicketResponse> tickets = ticketRepository.findByEvent_IdOrderByIdAsc(e.getId())
                .stream().map(this::toResponse).toList();
        long total = registrationRepository.countByEvent_Id(e.getId());
        Long seats = e.getMaxRegistrations() == null ? null : Math.max(0L, e.getMaxRegistrations() - total);
        return new TicketingResponse(e.getRegistrationStart(), e.getRegistrationEnd(),
                e.getMaxRegistrations(), total, seats, tickets);
    }
}