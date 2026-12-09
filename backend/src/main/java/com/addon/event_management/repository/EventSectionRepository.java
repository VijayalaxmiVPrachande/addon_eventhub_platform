package com.addon.event_management.repository;

import com.addon.event_management.entity.EventSection;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface EventSectionRepository extends JpaRepository<EventSection, Long> {

    List<EventSection> findByEvent_IdOrderByPositionAsc(Long eventId);

    List<EventSection> findByEvent_IdAndVisibleTrueOrderByPositionAsc(Long eventId);

    Optional<EventSection> findByIdAndEvent_Id(Long id, Long eventId);
}
