package com.addon.event_management.dto;

import com.addon.event_management.entity.SectionType;

import java.util.Map;

public record SectionResponse(
        Long id,
        SectionType type,
        String title,
        Map<String, Object> content,
        int position,
        boolean visible
) {
}
