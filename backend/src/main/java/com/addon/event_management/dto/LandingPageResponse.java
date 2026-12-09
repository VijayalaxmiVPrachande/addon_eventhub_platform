package com.addon.event_management.dto;

import java.util.List;

public record LandingPageResponse(
        PageSettingsResponse settings,
        List<SectionResponse> sections
) {
}
