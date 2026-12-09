package com.addon.event_management.exception;

import org.springframework.http.HttpStatus;

import lombok.Getter;

import java.util.Map;

@Getter
public class ApiException extends RuntimeException {
    private final HttpStatus status;
    private final Map<String, String> errors;

    public ApiException(HttpStatus status, String message) {
        super(message);
        this.status = status;
        this.errors = null;
    }

    public ApiException(HttpStatus status, String message, Map<String, String> errors) {
        super(message);
        this.status = status;
        this.errors = errors;
    }
}