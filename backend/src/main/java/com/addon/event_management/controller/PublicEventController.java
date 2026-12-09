package com.addon.event_management.controller;

import com.addon.event_management.dto.PublicEventResponse;
import com.addon.event_management.service.PublicEventService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
public class PublicEventController {

    private final PublicEventService publicEventService;

    @GetMapping("/events/{slug}")
    public PublicEventResponse getBySlug(@PathVariable String slug) {
        return publicEventService.getPublicBySlug(slug);
    }
}
