package com.addon.event_management.repository;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.addon.event_management.entity.Organization;
import com.addon.event_management.entity.Role;

public interface OrganizationRepository extends JpaRepository<Organization, Long> {
    Optional<Organization> findByEmail(String email);

    boolean existsByEmail(String email);

    boolean existsByRole(Role role);

    long countByRole(Role role);

    @Query("""
            select o from Organization o
            where o.role = com.addon.event_management.entity.Role.ORG
              and (:active is null or o.active = :active)
              and (:search is null or lower(o.name) like lower(concat('%', :search, '%'))
                   or lower(o.email) like lower(concat('%', :search, '%')))
            order by o.createdAt desc
            """)
    Page<Organization> searchOrganizations(@Param("search") String search,
                                           @Param("active") Boolean active,
                                           Pageable pageable);
}