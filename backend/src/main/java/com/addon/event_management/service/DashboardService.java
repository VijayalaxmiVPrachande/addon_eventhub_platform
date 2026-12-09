package com.addon.event_management.service;

import java.time.Clock;
import java.time.LocalDate;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.addon.event_management.dto.DashboardResponse;
import com.addon.event_management.dto.RecentRegistration;
import com.addon.event_management.entity.EventStatus;
import com.addon.event_management.repository.EventRepository;
import com.addon.event_management.repository.RegistrationRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final EventRepository eventRepository;
    private final RegistrationRepository registrationRepository;
    private final EventService eventService;
    private final Clock clock;

    @Transactional(readOnly = true)
    public DashboardResponse build(Long orgId) {
        LocalDate today = LocalDate.now(clock);
        return new DashboardResponse(
                eventRepository.countByOrganization_Id(orgId),
                eventRepository.countByOrganization_IdAndStatusAndTakenDownFalse(orgId, EventStatus.PUBLISHED),
                registrationRepository.countByEvent_Organization_Id(orgId),
                eventRepository.findTop5ByOrganization_IdAndEventDateGreaterThanEqualOrderByEventDateAsc(orgId, today)
                        .stream().map(eventService::toResponse).toList(),
                eventRepository.findTop5ByOrganization_IdAndEventDateLessThanOrderByEventDateDesc(orgId, today)
                        .stream().map(eventService::toResponse).toList(),
                registrationRepository.findTop5ByEvent_Organization_IdOrderByCreatedAtDesc(orgId)
                        .stream()
                        .map(r -> new RecentRegistration(r.getId(), r.getName(), r.getEmail(),
                                r.getEvent().getName(), r.getRegistrationCode(), r.getCreatedAt()))
                        .toList());
    }
}