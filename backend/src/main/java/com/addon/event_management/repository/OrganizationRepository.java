package com.addon.event_management.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.addon.event_management.entity.Organization;
import com.addon.event_management.entity.Role;

public interface OrganizationRepository extends JpaRepository<Organization, Long> {
    Optional<Organization> findByEmail(String email);

    boolean existsByEmail(String email);

    boolean existsByRole(Role role);
}