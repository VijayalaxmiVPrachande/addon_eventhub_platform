package com.addon.event_management.dto;

import java.util.List;

import jakarta.validation.constraints.NotEmpty;

public record ReorderRequest(
        @NotEmpty(message = "ids are required") List<Long> ids) {
}