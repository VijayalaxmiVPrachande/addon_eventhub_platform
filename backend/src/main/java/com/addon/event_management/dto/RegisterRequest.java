package com.addon.event_management.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank(message = "Organization name is required") @Size(max = 150, message = "Name must be at most 150 characters") String name,

        @NotBlank(message = "Email is required") @Email(message = "Invalid email format") String email,

        @NotBlank(message = "Phone is required") @Pattern(regexp = "^\\+?[0-9]{10,15}$", message = "Phone must be 10-15 digits") String phone,

        @NotBlank(message = "Password is required") @Size(min = 8, max = 100, message = "Password must be 8-100 characters") String password,

        @Size(max = 2000, message = "Description must be at most 2000 characters") String description) {
}