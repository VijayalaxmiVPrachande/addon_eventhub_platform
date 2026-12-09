package com.addon.event_management.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.addon.event_management.entity.Event;
import com.addon.event_management.entity.EventStatus;

import jakarta.persistence.LockModeType;

public interface EventRepository extends JpaRepository<Event, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select e from Event e where e.id = :id")
    Optional<Event> findByIdForUpdate(@Param("id") Long id);

    List<Event> findByOrganization_IdOrderByCreatedAtDesc(Long orgId);

    Optional<Event> findByIdAndOrganization_Id(Long id, Long orgId);

    Optional<Event> findBySlug(String slug);

    List<Event> findByStatusAndTakenDownFalseAndOrganization_ActiveTrueOrderByEventDateAsc(EventStatus status);

    boolean existsBySlug(String slug);

    long countByOrganization_Id(Long orgId);

    long countByOrganization_IdAndStatusAndTakenDownFalse(Long orgId, EventStatus status);

    List<Event> findTop5ByOrganization_IdAndEventDateGreaterThanEqualOrderByEventDateAsc(Long orgId, LocalDate date);

    List<Event> findTop5ByOrganization_IdAndEventDateLessThanOrderByEventDateDesc(Long orgId, LocalDate date);

    @Query(value = """
            select e from Event e
            join fetch e.organization o
            where (:status is null or e.status = :status)
              and (:takenDown is null or e.takenDown = :takenDown)
            order by e.createdAt desc
            """,
            countQuery = """
            select count(e) from Event e
            where (:status is null or e.status = :status)
              and (:takenDown is null or e.takenDown = :takenDown)
            """)
    Page<Event> findAllForAdmin(@Param("status") EventStatus status,
                                @Param("takenDown") Boolean takenDown,
                                Pageable pageable);
}