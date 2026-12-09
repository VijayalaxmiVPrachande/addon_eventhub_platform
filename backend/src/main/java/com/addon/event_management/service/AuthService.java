package com.addon.event_management.service;

import com.addon.event_management.dto.*;
import com.addon.event_management.entity.Organization;
import com.addon.event_management.entity.Role;
import com.addon.event_management.exception.ApiException;
import com.addon.event_management.repository.OrganizationRepository;
import com.addon.event_management.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final OrganizationRepository organizationRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final FileStorageService fileStorageService;

    public AuthResponse register(RegisterRequest req, MultipartFile logo) {
        String email = req.email().trim().toLowerCase();
        if (organizationRepository.existsByEmail(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists");
        }
        String logoPath = (logo != null && !logo.isEmpty())
                ? fileStorageService.storeImage(logo, "logos")
                : null;

        Organization org = Organization.builder()
                .name(req.name().trim())
                .email(email)
                .phone(req.phone())
                .passwordHash(passwordEncoder.encode(req.password()))
                .description(req.description())
                .logoPath(logoPath)
                .role(Role.ORG)
                .build();
        organizationRepository.save(org);
        return toResponse(org);
    }

    public AuthResponse login(LoginRequest req) {
        Organization org = organizationRepository.findByEmail(req.email().trim().toLowerCase())
                .filter(o -> passwordEncoder.matches(req.password(), o.getPasswordHash()))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));
        if (!org.isActive()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "This account has been deactivated");
        }
        return toResponse(org);
    }

    public AuthResponse toResponse(Organization org) {
        return new AuthResponse(jwtService.generateToken(org), org.getId(), org.getName(),
                org.getEmail(), org.getRole().name(), org.getLogoPath());
    }
}