package com.addon.event_management.service;

import com.addon.event_management.dto.*;
import com.addon.event_management.entity.*;
import com.addon.event_management.exception.ApiException;
import com.addon.event_management.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PublicEventService {

    private final EventRepository eventRepository;
    private final EventSectionRepository sectionRepository;
    private final FormFieldRepository formFieldRepository;
    private final TicketCategoryRepository ticketRepository;
    private final RegistrationRepository registrationRepository;
    private final LandingPageService landingPageService;
    private final EventService eventService;
    private final Clock clock;

    public record PublicEventSummary(
            Long id, String name, String slug, String category,
            java.time.LocalDate eventDate, java.time.LocalTime startTime, java.time.LocalTime endTime,
            EventMode mode, String venue, String organizationName, String bannerUrl, String tagline
    ) {}

    @Transactional(readOnly = true)
    public List<PublicEventSummary> listPublicEvents() {
        return eventRepository
                .findByStatusAndTakenDownFalseAndOrganization_ActiveTrueOrderByEventDateAsc(EventStatus.PUBLISHED)
                .stream()
                .map(e -> new PublicEventSummary(
                        e.getId(), e.getName(), e.getSlug(), e.getCategory(),
                        e.getEventDate(), e.getStartTime(), e.getEndTime(),
                        e.getMode(), e.getVenue(), e.getOrganization().getName(),
                        e.getBannerPath(), e.getTagline()
                )).toList();
    }

    @Transactional(readOnly = true)
    public PublicEventResponse getPreview(Long orgId, Long eventId) {
        Event event = eventService.findOwned(orgId, eventId);
        return buildPublicResponse(event);
    }

    @Transactional(readOnly = true)
    public PublicEventResponse getPublicBySlug(String slug) {
        Event event = eventRepository.findBySlug(slug)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Event not found"));
        boolean visiblePublicly = (event.getStatus() == EventStatus.PUBLISHED || event.getStatus() == EventStatus.CANCELLED)
                && !event.isTakenDown()
                && event.getOrganization().isActive();
        if (!visiblePublicly) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Event not found");
        }
        return buildPublicResponse(event);
    }

    public PublicEventResponse buildPublicResponse(Event event) {
        List<SectionResponse> sections = sectionRepository.findByEvent_IdAndVisibleTrueOrderByPositionAsc(event.getId())
                .stream().map(landingPageService::toSectionResponse).toList();

        List<FormFieldResponse> fields = formFieldRepository.findByEvent_IdOrderBySortOrderAsc(event.getId())
                .stream().map(f -> new FormFieldResponse(
                        f.getId(), f.getLabel(), f.getFieldType(), f.isRequired(),
                        new ArrayList<>(f.getOptions()), f.getSortOrder()))
                .toList();

        List<TicketResponse> tickets = ticketRepository.findByEvent_IdOrderByIdAsc(event.getId())
                .stream().map(t -> {
                    long reg = registrationRepository.countByTicketCategory_Id(t.getId());
                    return new TicketResponse(t.getId(), t.getName(), t.getQuantity(), reg, Math.max(0, t.getQuantity() - reg));
                }).toList();

        long totalReg = registrationRepository.countByEvent_Id(event.getId());
        Long seatsRemaining = event.getMaxRegistrations() == null
                ? null
                : Math.max(0, event.getMaxRegistrations() - totalReg);

        RegistrationState state = computeRegistrationState(event, tickets, seatsRemaining);

        return new PublicEventResponse(
                event.getId(),
                event.getName(),
                event.getSlug(),
                event.getDescription(),
                event.getCategory(),
                event.getEventDate(),
                event.getStartTime(),
                event.getEndTime(),
                event.getMode(),
                event.getVenue(),
                event.getOrganizerName(),
                event.getContactEmail(),
                event.getContactPhone(),
                event.getOrganization().getName(),
                event.getOrganization().getLogoPath(),
                event.getStatus(),
                landingPageService.toSettingsResponse(event),
                sections,
                fields,
                tickets,
                seatsRemaining,
                event.getRegistrationStart(),
                event.getRegistrationEnd(),
                state
        );
    }

    public RegistrationState computeRegistrationState(Event event, List<TicketResponse> tickets, Long seatsRemaining) {
        if (event.getStatus() == EventStatus.CANCELLED) {
            return RegistrationState.CANCELLED;
        }
        if (event.isRegistrationClosed()) {
            return RegistrationState.CLOSED;
        }
        LocalDateTime now = LocalDateTime.now(clock);
        if (event.getRegistrationStart() != null && now.isBefore(event.getRegistrationStart())) {
            return RegistrationState.NOT_STARTED;
        }
        if (event.getRegistrationEnd() != null && now.isAfter(event.getRegistrationEnd())) {
            return RegistrationState.ENDED;
        }
        if (event.getRegistrationEnd() == null
                && LocalDateTime.of(event.getEventDate(), event.getEndTime()).isBefore(now)) {
            return RegistrationState.ENDED;
        }
        if (seatsRemaining != null && seatsRemaining <= 0) {
            return RegistrationState.FULL;
        }
        boolean anyTicketHasSeats = tickets.stream().anyMatch(t -> t.remaining() > 0);
        if (tickets.isEmpty() || !anyTicketHasSeats) {
            return RegistrationState.FULL;
        }
        return RegistrationState.OPEN;
    }
}
