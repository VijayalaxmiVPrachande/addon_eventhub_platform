package com.addon.event_management.controller;

import com.addon.event_management.dto.ParticipantDetailResponse;
import com.addon.event_management.dto.ParticipantPageResponse;
import com.addon.event_management.security.AuthUser;
import com.addon.event_management.service.ParticipantService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/events/{eventId}/participants")
@PreAuthorize("hasRole('ORG')")
@RequiredArgsConstructor
public class ParticipantController {

    private final ParticipantService participantService;

    @GetMapping
    public ParticipantPageResponse list(@AuthenticationPrincipal AuthUser user,
                                        @PathVariable Long eventId,
                                        @RequestParam(required = false) String search,
                                        @RequestParam(required = false) Long ticketId,
                                        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                                        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
                                        @RequestParam(defaultValue = "0") int page,
                                        @RequestParam(defaultValue = "20") int size) {
        return participantService.list(user.id(), eventId, search, ticketId, from, to, page, size);
    }

    @GetMapping("/{registrationId}")
    public ParticipantDetailResponse getDetail(@AuthenticationPrincipal AuthUser user,
                                               @PathVariable Long eventId,
                                               @PathVariable Long registrationId) {
        return participantService.getDetail(user.id(), eventId, registrationId);
    }

    @GetMapping("/export")
    public ResponseEntity<byte[]> exportCsv(@AuthenticationPrincipal AuthUser user,
                                            @PathVariable Long eventId,
                                            @RequestParam(required = false) String search,
                                            @RequestParam(required = false) Long ticketId,
                                            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                                            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        byte[] csv = participantService.exportCsv(user.id(), eventId, search, ticketId, from, to);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"participants-event-" + eventId + ".csv\"")
                .contentType(MediaType.parseMediaType("text/csv; charset=UTF-8"))
                .body(csv);
    }
}
