package com.addon.event_management.service;

import com.addon.event_management.entity.Event;
import com.addon.event_management.entity.EventStatus;
import com.addon.event_management.entity.Organization;
import com.addon.event_management.entity.Role;
import com.addon.event_management.exception.ApiException;
import com.addon.event_management.repository.EventRepository;
import com.addon.event_management.repository.OrganizationRepository;
import com.addon.event_management.repository.RegistrationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final OrganizationRepository organizationRepository;
    private final EventRepository eventRepository;
    private final RegistrationRepository registrationRepository;

    public record StatsResponse(long totalOrganizations, long totalEvents, long totalRegistrations) {}

    public record AdminOrgItem(
            Long id, String name, String email, String phone, boolean active,
            long eventCount, LocalDateTime createdAt
    ) {}

    public record AdminEventItem(
            Long id, String name, String slug, String organizationName, boolean organizationActive,
            LocalDate eventDate, EventStatus status, boolean takenDown, String takedownReason,
            long registrationCount, LocalDateTime createdAt
    ) {}

    @Transactional(readOnly = true)
    public StatsResponse getStats() {
        return new StatsResponse(
                organizationRepository.countByRole(Role.ORG),
                eventRepository.count(),
                registrationRepository.count()
        );
    }

    @Transactional(readOnly = true)
    public Map<String, Object> listOrganizations(String search, Boolean active, int page, int size) {
        String cleanSearch = (search == null || search.isBlank()) ? null : search.trim();
        Page<Organization> p = organizationRepository.searchOrganizations(
                cleanSearch, active, PageRequest.of(Math.max(0, page), Math.min(Math.max(1, size), 100)));

        var items = p.getContent().stream().map(o -> new AdminOrgItem(
                o.getId(), o.getName(), o.getEmail(), o.getPhone(), o.isActive(),
                eventRepository.countByOrganization_Id(o.getId()), o.getCreatedAt()
        )).toList();

        return Map.of(
                "content", items,
                "page", p.getNumber(),
                "totalPages", p.getTotalPages(),
                "totalElements", p.getTotalElements()
        );
    }

    @Transactional
    public AdminOrgItem setOrganizationActive(Long orgId, boolean active) {
        Organization org = organizationRepository.findById(orgId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Organization not found"));
        if (org.getRole() == Role.ADMIN) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Admin accounts cannot be deactivated");
        }
        org.setActive(active);
        organizationRepository.save(org);
        return new AdminOrgItem(
                org.getId(), org.getName(), org.getEmail(), org.getPhone(), org.isActive(),
                eventRepository.countByOrganization_Id(org.getId()), org.getCreatedAt()
        );
    }

    @Transactional(readOnly = true)
    public Map<String, Object> listEvents(EventStatus status, Boolean takenDown, int page, int size) {
        Page<Event> p = eventRepository.findAllForAdmin(
                status, takenDown, PageRequest.of(Math.max(0, page), Math.min(Math.max(1, size), 100)));

        var items = p.getContent().stream().map(e -> new AdminEventItem(
                e.getId(), e.getName(), e.getSlug(), e.getOrganization().getName(),
                e.getOrganization().isActive(), e.getEventDate(), e.getStatus(),
                e.isTakenDown(), e.getTakedownReason(),
                registrationRepository.countByEvent_Id(e.getId()), e.getCreatedAt()
        )).toList();

        return Map.of(
                "content", items,
                "page", p.getNumber(),
                "totalPages", p.getTotalPages(),
                "totalElements", p.getTotalElements()
        );
    }

    @Transactional
    public AdminEventItem setEventTakedown(Long eventId, boolean takedown, String reason) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Event not found"));
        if (takedown) {
            String cleanReason = reason == null ? "" : reason.trim();
            if (cleanReason.isEmpty()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Provide a reason for taking down the event");
            }
            if (cleanReason.length() > 255) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Reason must be at most 255 characters");
            }
            event.setTakenDown(true);
            event.setTakedownReason(cleanReason);
        } else {
            event.setTakenDown(false);
            event.setTakedownReason(null);
        }
        eventRepository.save(event);
        return new AdminEventItem(
                event.getId(), event.getName(), event.getSlug(), event.getOrganization().getName(),
                event.getOrganization().isActive(), event.getEventDate(), event.getStatus(),
                event.isTakenDown(), event.getTakedownReason(),
                registrationRepository.countByEvent_Id(event.getId()), event.getCreatedAt()
        );
    }
}
