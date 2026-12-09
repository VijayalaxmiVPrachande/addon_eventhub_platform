package com.addon.event_management.controller;

import com.addon.event_management.dto.*;
import com.addon.event_management.entity.Organization;
import com.addon.event_management.exception.ApiException;
import com.addon.event_management.repository.OrganizationRepository;
import com.addon.event_management.security.AuthUser;
import com.addon.event_management.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final OrganizationRepository organizationRepository;

    @PostMapping(value = "/auth/register", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @ModelAttribute RegisterRequest request,
            @RequestParam(value = "logo", required = false) MultipartFile logo) {
        return authService.register(request, logo);
    }

    @PostMapping("/auth/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    /** Lets the frontend restore the session after a page reload. */
    @GetMapping("/me")
    public Map<String, Object> me(@AuthenticationPrincipal AuthUser user) {
        Organization org = organizationRepository.findById(user.id())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Account not found"));
        return Map.of("id", org.getId(), "name", org.getName(), "email", org.getEmail(),
                "role", org.getRole().name(),
                "logoUrl", org.getLogoPath() == null ? "" : org.getLogoPath());
    }
}