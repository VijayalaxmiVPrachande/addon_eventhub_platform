package com.addon.event_management.service;

import java.time.Clock;
import java.time.LocalDate;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.addon.event_management.dto.EventRequest;
import com.addon.event_management.dto.EventResponse;
import com.addon.event_management.entity.Event;
import com.addon.event_management.entity.EventStatus;
import com.addon.event_management.exception.ApiException;
import com.addon.event_management.repository.EventRepository;
import com.addon.event_management.repository.OrganizationRepository;
import com.addon.event_management.repository.RegistrationRepository;
import com.addon.event_management.repository.TicketCategoryRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class EventService {

    private final EventRepository eventRepository;
    private final OrganizationRepository organizationRepository;
    private final RegistrationRepository registrationRepository;
    private final TicketCategoryRepository ticketCategoryRepository;
    private final FileStorageService fileStorageService;
    private final Clock clock;

    @Transactional
    public EventResponse create(Long orgId, EventRequest req) {
        validateTimes(req);
        if (req.eventDate().isBefore(LocalDate.now(clock))) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Event date cannot be in the past");
        }
        Event event = new Event();
        apply(event, req);
        event.setOrganization(organizationRepository.getReferenceById(orgId));
        event.setSlug(generateUniqueSlug(req.name()));
        event.setStatus(EventStatus.DRAFT);
        return toResponse(eventRepository.save(event));
    }

    @Transactional(readOnly = true)
    public List<EventResponse> list(Long orgId) {
        return eventRepository.findByOrganization_IdOrderByCreatedAtDesc(orgId)
                .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public EventResponse get(Long orgId, Long eventId) {
        return toResponse(findOwned(orgId, eventId));
    }

    @Transactional
    public EventResponse update(Long orgId, Long eventId, EventRequest req) {
        validateTimes(req);
        Event event = findOwned(orgId, eventId);
        apply(event, req);
        return toResponse(eventRepository.save(event));
    }

    @Transactional
    public EventResponse uploadBanner(Long orgId, Long eventId, MultipartFile file) {
        Event event = findOwned(orgId, eventId);
        requireFile(file);
        event.setBannerPath(fileStorageService.storeImage(file, "events"));
        return toResponse(eventRepository.save(event));
    }

    @Transactional
    public EventResponse uploadLogo(Long orgId, Long eventId, MultipartFile file) {
        Event event = findOwned(orgId, eventId);
        requireFile(file);
        event.setLogoPath(fileStorageService.storeImage(file, "events"));
        return toResponse(eventRepository.save(event));
    }

    @Transactional
    public void delete(Long orgId, Long eventId) {
        eventRepository.delete(findOwned(orgId, eventId));
    }

    @Transactional
    public EventResponse publish(Long orgId, Long eventId) {
        Event event = findOwned(orgId, eventId);
        if (event.isTakenDown()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "A taken-down event cannot be published");
        }
        if (event.getStatus() == EventStatus.CANCELLED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "A cancelled event cannot be published");
        }
        if (ticketCategoryRepository.findByEvent_IdOrderByIdAsc(eventId).isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Add at least one ticket category before publishing");
        }
        event.setStatus(EventStatus.PUBLISHED);
        return toResponse(eventRepository.save(event));
    }

    @Transactional
    public EventResponse unpublish(Long orgId, Long eventId) {
        Event event = findOwned(orgId, eventId);
        if (event.getStatus() == EventStatus.CANCELLED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cancelled events cannot be unpublished");
        }
        event.setStatus(EventStatus.UNPUBLISHED);
        return toResponse(eventRepository.save(event));
    }

    @Transactional
    public EventResponse setRegistrationClosed(Long orgId, Long eventId, boolean closed) {
        Event event = findOwned(orgId, eventId);
        event.setRegistrationClosed(closed);
        return toResponse(eventRepository.save(event));
    }

    @Transactional
    public EventResponse cancel(Long orgId, Long eventId) {
        Event event = findOwned(orgId, eventId);
        event.setStatus(EventStatus.CANCELLED);
        return toResponse(eventRepository.save(event));
    }

    // ---- helpers ----

    /** Ownership check: the event is loaded by id AND organization id. */
    public Event findOwned(Long orgId, Long eventId) {
        return eventRepository.findByIdAndOrganization_Id(eventId, orgId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Event not found"));
    }

    public EventResponse toResponse(Event e) {
        return new EventResponse(
                e.getId(), e.getName(), e.getSlug(), e.getDescription(), e.getCategory(),
                e.getEventDate(), e.getStartTime(), e.getEndTime(),
                e.getMode(), e.getVenue(), e.getOrganizerName(),
                e.getContactEmail(), e.getContactPhone(),
                e.getBannerPath(), e.getLogoPath(),
                e.getStatus(), e.isTakenDown(), e.getTakedownReason(),
                e.isRegistrationClosed(), registrationRepository.countByEvent_Id(e.getId()), e.getCreatedAt());
    }

    private void apply(Event e, EventRequest r) {
        e.setName(r.name().trim());
        e.setDescription(r.description().trim());
        e.setCategory(r.category().trim());
        e.setEventDate(r.eventDate());
        e.setStartTime(r.startTime());
        e.setEndTime(r.endTime());
        e.setMode(r.mode());
        e.setVenue(r.venue().trim());
        e.setOrganizerName(r.organizerName().trim());
        e.setContactEmail(r.contactEmail().trim());
        e.setContactPhone(r.contactPhone());
    }

    private void validateTimes(EventRequest r) {
        if (!r.endTime().isAfter(r.startTime())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "End time must be after start time");
        }
    }

    private void requireFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Please choose an image file");
        }
    }

    private String generateUniqueSlug(String name) {
        String base = name.toLowerCase()
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-+|-+$)", "");
        if (base.isEmpty())
            base = "event";
        if (base.length() > 60)
            base = base.substring(0, 60).replaceAll("-+$", "");
        String slug = base;
        int n = 2;
        while (eventRepository.existsBySlug(slug)) {
            slug = base + "-" + n++;
        }
        return slug;
    }
}