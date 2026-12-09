package com.addon.event_management.dto;

import com.addon.event_management.entity.FormFieldType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

public record FormFieldRequest(
        @NotBlank(message = "Label is required")
        @Size(max = 150, message = "Label must be at most 150 characters")
        String label,

        @NotNull(message = "Field type is required")
        FormFieldType type,

        boolean required,

        @Size(max = 50, message = "At most 50 options are allowed")
        List<String> options
) {
}
