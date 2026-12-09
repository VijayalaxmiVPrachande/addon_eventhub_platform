package com.addon.event_management.dto;

import com.addon.event_management.entity.EventTemplate;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.List;

public record PageSettingsRequest(
        @Size(max = 200, message = "Headline must be at most 200 characters")
        String headline,

        @Size(max = 300, message = "Tagline must be at most 300 characters")
        String tagline,

        @Size(max = 10, message = "At most 10 highlights are allowed")
        List<String> highlights,

        @NotNull(message = "Template is required")
        EventTemplate template,

        @NotNull(message = "Primary color is required")
        @Pattern(regexp = "^#[0-9a-fA-F]{6}$", message = "Primary color must be a valid hex code like #4f46e5")
        String primaryColor,

        @NotNull(message = "Font family is required")
        String fontFamily
) {
}
