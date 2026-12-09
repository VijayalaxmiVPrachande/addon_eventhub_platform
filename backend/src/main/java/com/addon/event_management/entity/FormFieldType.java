package com.addon.event_management.entity;

public enum FormFieldType {
    TEXT,
    TEXTAREA,
    EMAIL,
    PHONE,
    NUMBER,
    DROPDOWN,
    RADIO,
    CHECKBOX,
    DATE;

    public boolean hasOptions() {
        return this == DROPDOWN || this == RADIO || this == CHECKBOX;
    }
}
