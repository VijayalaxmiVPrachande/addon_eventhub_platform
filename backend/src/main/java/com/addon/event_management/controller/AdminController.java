package com.addon.event_management.controller;

import com.addon.event_management.entity.EventStatus;
import com.addon.event_management.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    public record ActiveRequest(boolean active) {}

    public record TakedownRequest(boolean takedown, String reason) {}

    @GetMapping("/stats")
    public AdminService.StatsResponse stats() {
        return adminService.getStats();
    }

    @GetMapping("/organizations")
    public Map<String, Object> listOrganizations(@RequestParam(required = false) String search,
                                                 @RequestParam(required = false) Boolean active,
                                                 @RequestParam(defaultValue = "0") int page,
                                                 @RequestParam(defaultValue = "20") int size) {
        return adminService.listOrganizations(search, active, page, size);
    }

    @PatchMapping("/organizations/{id}/active")
    public AdminService.AdminOrgItem setOrganizationActive(@PathVariable Long id,
                                                           @RequestBody ActiveRequest request) {
        return adminService.setOrganizationActive(id, request.active());
    }

    @GetMapping("/events")
    public Map<String, Object> listEvents(@RequestParam(required = false) EventStatus status,
                                          @RequestParam(required = false) Boolean takenDown,
                                          @RequestParam(defaultValue = "0") int page,
                                          @RequestParam(defaultValue = "20") int size) {
        return adminService.listEvents(status, takenDown, page, size);
    }

    @PatchMapping("/events/{id}/takedown")
    public AdminService.AdminEventItem setEventTakedown(@PathVariable Long id,
                                                        @RequestBody TakedownRequest request) {
        return adminService.setEventTakedown(id, request.takedown(), request.reason());
    }
}
