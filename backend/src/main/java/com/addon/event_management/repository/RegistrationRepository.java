package com.addon.event_management.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.addon.event_management.entity.Registration;

public interface RegistrationRepository extends JpaRepository<Registration, Long> {

    boolean existsByEvent_IdAndEmailIgnoreCase(Long eventId, String email);

    boolean existsByRegistrationCode(String registrationCode);

    Optional<Registration> findByRegistrationCode(String registrationCode);

    long countByEvent_Id(Long eventId);

    long countByEvent_Organization_Id(Long orgId);

    long countByTicketCategory_Id(Long ticketCategoryId);

    List<Registration> findTop5ByEvent_Organization_IdOrderByCreatedAtDesc(Long orgId);
}