package com.addon.event_management.dto;

import com.addon.event_management.entity.SectionType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.Map;

public record SectionRequest(
        @NotNull(message = "Section type is required")
        SectionType type,

        @NotBlank(message = "Section title is required")
        @Size(max = 120, message = "Title must be at most 120 characters")
        String title,

        @NotNull(message = "Section content is required")
        Map<String, Object> content,

        Boolean visible
) {
}
