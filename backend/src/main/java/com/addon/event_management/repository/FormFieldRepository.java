package com.addon.event_management.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.addon.event_management.entity.FormField;

public interface FormFieldRepository extends JpaRepository<FormField, Long> {
    List<FormField> findByEvent_IdOrderBySortOrderAsc(Long eventId);

    Optional<FormField> findByIdAndEvent_Id(Long id, Long eventId);
}