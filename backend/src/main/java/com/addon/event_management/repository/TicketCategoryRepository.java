package com.addon.event_management.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.addon.event_management.entity.TicketCategory;

public interface TicketCategoryRepository extends JpaRepository<TicketCategory, Long> {
    List<TicketCategory> findByEvent_IdOrderByIdAsc(Long eventId);

    Optional<TicketCategory> findByIdAndEvent_Id(Long id, Long eventId);

    // Native "FOR UPDATE": TiDB does not support Hibernate's "FOR UPDATE OF alias"
    @Query(value = "select * from ticket_categories where id = :id and event_id = :eventId for update", nativeQuery = true)
    Optional<TicketCategory> findByIdAndEventIdForUpdate(@Param("id") Long id, @Param("eventId") Long eventId);
}