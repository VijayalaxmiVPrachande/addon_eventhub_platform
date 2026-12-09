package com.addon.event_management.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.addon.event_management.dto.FormFieldRequest;
import com.addon.event_management.dto.FormFieldResponse;
import com.addon.event_management.dto.ReorderRequest;
import com.addon.event_management.security.AuthUser;
import com.addon.event_management.service.FormFieldService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/events/{eventId}/form-fields")
@PreAuthorize("hasRole('ORG')")
@RequiredArgsConstructor
public class FormFieldController {

    private final FormFieldService formFieldService;

    @GetMapping
    public List<FormFieldResponse> list(@AuthenticationPrincipal AuthUser user, @PathVariable Long eventId) {
        return formFieldService.list(user.id(), eventId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public List<FormFieldResponse> create(@AuthenticationPrincipal AuthUser user, @PathVariable Long eventId,
            @Valid @RequestBody FormFieldRequest request) {
        return formFieldService.create(user.id(), eventId, request);
    }

    @PutMapping("/reorder")
    public List<FormFieldResponse> reorder(@AuthenticationPrincipal AuthUser user, @PathVariable Long eventId,
            @Valid @RequestBody ReorderRequest request) {
        return formFieldService.reorder(user.id(), eventId, request.ids());
    }

    @PutMapping("/{fieldId}")
    public List<FormFieldResponse> update(@AuthenticationPrincipal AuthUser user, @PathVariable Long eventId,
            @PathVariable Long fieldId, @Valid @RequestBody FormFieldRequest request) {
        return formFieldService.update(user.id(), eventId, fieldId, request);
    }

    @DeleteMapping("/{fieldId}")
    public List<FormFieldResponse> delete(@AuthenticationPrincipal AuthUser user, @PathVariable Long eventId,
            @PathVariable Long fieldId) {
        return formFieldService.delete(user.id(), eventId, fieldId);
    }
}