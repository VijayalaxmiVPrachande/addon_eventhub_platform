package com.addon.event_management.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.addon.event_management.entity.Event;
import com.addon.event_management.entity.EventStatus;

public interface EventRepository extends JpaRepository<Event, Long> {

    List<Event> findByOrganization_IdOrderByCreatedAtDesc(Long orgId);

    Optional<Event> findByIdAndOrganization_Id(Long id, Long orgId);

    Optional<Event> findBySlug(String slug);

    boolean existsBySlug(String slug);

    long countByOrganization_Id(Long orgId);

    long countByOrganization_IdAndStatusAndTakenDownFalse(Long orgId, EventStatus status);

    List<Event> findTop5ByOrganization_IdAndEventDateGreaterThanEqualOrderByEventDateAsc(Long orgId, LocalDate date);

    List<Event> findTop5ByOrganization_IdAndEventDateLessThanOrderByEventDateDesc(Long orgId, LocalDate date);
}