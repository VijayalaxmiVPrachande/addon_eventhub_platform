package com.addon.event_management.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.addon.event_management.entity.Registration;

public interface RegistrationRepository extends JpaRepository<Registration, Long> {

    boolean existsByEvent_IdAndEmailIgnoreCase(Long eventId, String email);

    boolean existsByRegistrationCode(String registrationCode);

    Optional<Registration> findByRegistrationCode(String registrationCode);

    Optional<Registration> findByIdAndEvent_Id(Long id, Long eventId);

    long countByEvent_Id(Long eventId);

    long countByEvent_Organization_Id(Long orgId);

    long countByTicketCategory_Id(Long ticketCategoryId);

    List<Registration> findTop5ByEvent_Organization_IdOrderByCreatedAtDesc(Long orgId);

    List<Registration> findByEvent_IdOrderByCreatedAtAsc(Long eventId);

    @Query(value = """
            select r from Registration r
            left join fetch r.ticketCategory tc
            where r.event.id = :eventId
              and (:ticketId is null or tc.id = :ticketId)
              and (:fromDate is null or r.createdAt >= :fromDate)
              and (:toDate is null or r.createdAt <= :toDate)
              and (:search is null or lower(r.name) like lower(concat('%', :search, '%'))
                   or lower(r.email) like lower(concat('%', :search, '%'))
                   or (r.phone is not null and r.phone like concat('%', :search, '%')))
            order by r.createdAt desc
            """,
            countQuery = """
            select count(r) from Registration r
            where r.event.id = :eventId
              and (:ticketId is null or r.ticketCategory.id = :ticketId)
              and (:fromDate is null or r.createdAt >= :fromDate)
              and (:toDate is null or r.createdAt <= :toDate)
              and (:search is null or lower(r.name) like lower(concat('%', :search, '%'))
                   or lower(r.email) like lower(concat('%', :search, '%'))
                   or (r.phone is not null and r.phone like concat('%', :search, '%')))
            """)
    Page<Registration> searchByEvent(@Param("eventId") Long eventId,
                                     @Param("search") String search,
                                     @Param("ticketId") Long ticketId,
                                     @Param("fromDate") LocalDateTime fromDate,
                                     @Param("toDate") LocalDateTime toDate,
                                     Pageable pageable);

    @Query("""
            select r from Registration r
            left join fetch r.ticketCategory tc
            where r.event.id = :eventId
              and (:ticketId is null or tc.id = :ticketId)
              and (:fromDate is null or r.createdAt >= :fromDate)
              and (:toDate is null or r.createdAt <= :toDate)
              and (:search is null or lower(r.name) like lower(concat('%', :search, '%'))
                   or lower(r.email) like lower(concat('%', :search, '%'))
                   or (r.phone is not null and r.phone like concat('%', :search, '%')))
            order by r.createdAt desc
            """)
    List<Registration> searchAllByEvent(@Param("eventId") Long eventId,
                                        @Param("search") String search,
                                        @Param("ticketId") Long ticketId,
                                        @Param("fromDate") LocalDateTime fromDate,
                                        @Param("toDate") LocalDateTime toDate);
}