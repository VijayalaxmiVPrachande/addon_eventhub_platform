package com.addon.event_management.controller;

import com.addon.event_management.dto.*;
import com.addon.event_management.security.AuthUser;
import com.addon.event_management.service.LandingPageService;
import com.addon.event_management.service.PublicEventService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/events/{eventId}")
@PreAuthorize("hasRole('ORG')")
@RequiredArgsConstructor
public class LandingPageController {

    private final LandingPageService landingPageService;
    private final PublicEventService publicEventService;

    @GetMapping("/preview")
    public PublicEventResponse preview(@AuthenticationPrincipal AuthUser user, @PathVariable Long eventId) {
        return publicEventService.getPreview(user.id(), eventId);
    }

    @GetMapping("/page")
    public LandingPageResponse getPage(@AuthenticationPrincipal AuthUser user, @PathVariable Long eventId) {
        return landingPageService.getPage(user.id(), eventId);
    }

    @PutMapping("/page")
    public LandingPageResponse updateSettings(@AuthenticationPrincipal AuthUser user,
                                              @PathVariable Long eventId,
                                              @Valid @RequestBody PageSettingsRequest request) {
        return landingPageService.updateSettings(user.id(), eventId, request);
    }

    @GetMapping("/sections")
    public List<SectionResponse> listSections(@AuthenticationPrincipal AuthUser user, @PathVariable Long eventId) {
        return landingPageService.listSections(user.id(), eventId);
    }

    @PostMapping("/sections")
    @ResponseStatus(HttpStatus.CREATED)
    public List<SectionResponse> addSection(@AuthenticationPrincipal AuthUser user,
                                            @PathVariable Long eventId,
                                            @Valid @RequestBody SectionRequest request) {
        return landingPageService.addSection(user.id(), eventId, request);
    }

    @PutMapping("/sections/reorder")
    public List<SectionResponse> reorderSections(@AuthenticationPrincipal AuthUser user,
                                                 @PathVariable Long eventId,
                                                 @Valid @RequestBody ReorderRequest request) {
        return landingPageService.reorderSections(user.id(), eventId, request.ids());
    }

    @PutMapping("/sections/{sectionId}")
    public List<SectionResponse> updateSection(@AuthenticationPrincipal AuthUser user,
                                               @PathVariable Long eventId,
                                               @PathVariable Long sectionId,
                                               @Valid @RequestBody SectionRequest request) {
        return landingPageService.updateSection(user.id(), eventId, sectionId, request);
    }

    @PatchMapping("/sections/{sectionId}/visibility")
    public List<SectionResponse> toggleVisibility(@AuthenticationPrincipal AuthUser user,
                                                  @PathVariable Long eventId,
                                                  @PathVariable Long sectionId) {
        return landingPageService.toggleVisibility(user.id(), eventId, sectionId);
    }

    @DeleteMapping("/sections/{sectionId}")
    public List<SectionResponse> deleteSection(@AuthenticationPrincipal AuthUser user,
                                               @PathVariable Long eventId,
                                               @PathVariable Long sectionId) {
        return landingPageService.deleteSection(user.id(), eventId, sectionId);
    }

    @PostMapping(value = "/sections/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Map<String, String> uploadSectionImage(@AuthenticationPrincipal AuthUser user,
                                                  @PathVariable Long eventId,
                                                  @RequestParam("file") MultipartFile file) {
        String url = landingPageService.uploadSectionImage(user.id(), eventId, file);
        return Map.of("url", url);
    }
}
