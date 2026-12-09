package com.addon.event_management.controller;

import com.addon.event_management.dto.PublicEventResponse;
import com.addon.event_management.dto.PublicRegisterRequest;
import com.addon.event_management.dto.RegistrationConfirmationResponse;
import com.addon.event_management.service.PublicEventService;
import com.addon.event_management.service.PublicRegistrationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
public class PublicEventController {

    private final PublicEventService publicEventService;
    private final PublicRegistrationService publicRegistrationService;

    @GetMapping("/events")
    public java.util.List<PublicEventService.PublicEventSummary> listPublished() {
        return publicEventService.listPublicEvents();
    }

    @GetMapping("/events/{slug}")
    public PublicEventResponse getBySlug(@PathVariable String slug) {
        return publicEventService.getPublicBySlug(slug);
    }

    @PostMapping("/events/{slug}/register")
    @ResponseStatus(HttpStatus.CREATED)
    public RegistrationConfirmationResponse register(@PathVariable String slug,
                                                     @Valid @RequestBody PublicRegisterRequest request) {
        return publicRegistrationService.register(slug, request);
    }

    @GetMapping("/registrations/{code}")
    public RegistrationConfirmationResponse getConfirmation(@PathVariable String code) {
        return publicRegistrationService.getConfirmation(code);
    }
}
