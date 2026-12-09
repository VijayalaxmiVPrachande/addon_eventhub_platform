package com.addon.event_management.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.addon.event_management.entity.TicketCategory;

public interface TicketCategoryRepository extends JpaRepository<TicketCategory, Long> {
    List<TicketCategory> findByEvent_IdOrderByIdAsc(Long eventId);

    Optional<TicketCategory> findByIdAndEvent_Id(Long id, Long eventId);
}