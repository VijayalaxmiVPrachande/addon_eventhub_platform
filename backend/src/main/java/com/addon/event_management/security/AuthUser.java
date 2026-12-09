package com.addon.event_management.security;

import com.addon.event_management.entity.Role;

public record AuthUser(Long id, Role role) {
}