package com.addon.event_management.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.addon.event_management.entity.Registration;

public interface RegistrationRepository extends JpaRepository<Registration, Long> {

    long countByEvent_Id(Long eventId);

    long countByEvent_Organization_Id(Long orgId);

    long countByTicketCategory_Id(Long ticketCategoryId);

    List<Registration> findTop5ByEvent_Organization_IdOrderByCreatedAtDesc(Long orgId);
}