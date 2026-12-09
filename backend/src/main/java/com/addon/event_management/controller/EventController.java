package com.addon.event_management.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

import com.addon.event_management.dto.EventRequest;
import com.addon.event_management.dto.EventResponse;
import com.addon.event_management.security.AuthUser;
import com.addon.event_management.service.EventService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/events")
@PreAuthorize("hasRole('ORG')")
@RequiredArgsConstructor
public class EventController {

    private final EventService eventService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public EventResponse create(@AuthenticationPrincipal AuthUser user,
            @Valid @RequestBody EventRequest request) {
        return eventService.create(user.id(), request);
    }

    @GetMapping
    public List<EventResponse> list(@AuthenticationPrincipal AuthUser user) {
        return eventService.list(user.id());
    }

    @GetMapping("/{id}")
    public EventResponse get(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        return eventService.get(user.id(), id);
    }

    @PutMapping("/{id}")
    public EventResponse update(@AuthenticationPrincipal AuthUser user, @PathVariable Long id,
            @Valid @RequestBody EventRequest request) {
        return eventService.update(user.id(), id, request);
    }

    @PostMapping(value = "/{id}/banner", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public EventResponse uploadBanner(@AuthenticationPrincipal AuthUser user, @PathVariable Long id,
            @RequestParam("file") MultipartFile file) {
        return eventService.uploadBanner(user.id(), id, file);
    }

    @PostMapping(value = "/{id}/logo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public EventResponse uploadLogo(@AuthenticationPrincipal AuthUser user, @PathVariable Long id,
            @RequestParam("file") MultipartFile file) {
        return eventService.uploadLogo(user.id(), id, file);
    }

    @PostMapping("/{id}/publish")
    public EventResponse publish(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        return eventService.publish(user.id(), id);
    }

    @PostMapping("/{id}/unpublish")
    public EventResponse unpublish(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        return eventService.unpublish(user.id(), id);
    }

    @PatchMapping("/{id}/registration-closed")
    public EventResponse setRegistrationClosed(@AuthenticationPrincipal AuthUser user, @PathVariable Long id,
            @RequestBody Map<String, Boolean> body) {
        boolean closed = Boolean.TRUE.equals(body.get("closed"));
        return eventService.setRegistrationClosed(user.id(), id, closed);
    }

    @PostMapping("/{id}/cancel")
    public EventResponse cancel(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        return eventService.cancel(user.id(), id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        eventService.delete(user.id(), id);
    }
}