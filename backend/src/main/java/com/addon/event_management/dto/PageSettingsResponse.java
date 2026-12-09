package com.addon.event_management.dto;

import com.addon.event_management.entity.EventTemplate;

import java.util.List;

public record PageSettingsResponse(
        String headline,
        String tagline,
        List<String> highlights,
        EventTemplate template,
        String primaryColor,
        String fontFamily,
        String bannerUrl,
        String logoUrl
) {
}
