package com.addon.event_management.dto;

import com.addon.event_management.entity.FormFieldType;

import java.util.List;

public record FormFieldResponse(
        Long id, String label, FormFieldType type, boolean required,
        List<String> options, int sortOrder) {
}