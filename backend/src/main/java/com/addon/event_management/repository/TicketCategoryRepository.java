package com.addon.event_management.repository;

import java.util.List;
import java.util.Optional;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.addon.event_management.entity.TicketCategory;

public interface TicketCategoryRepository extends JpaRepository<TicketCategory, Long> {
    List<TicketCategory> findByEvent_IdOrderByIdAsc(Long eventId);

    Optional<TicketCategory> findByIdAndEvent_Id(Long id, Long eventId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select t from TicketCategory t where t.id = :id and t.event.id = :eventId")
    Optional<TicketCategory> findByIdAndEventIdForUpdate(@Param("id") Long id, @Param("eventId") Long eventId);
}