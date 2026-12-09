package com.addon.event_management.entity;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

/** Stores a list of short strings in one TEXT column, one entry per line. */
@Converter
public class StringListConverter implements AttributeConverter<List<String>, String> {

    private static final String SEPARATOR = "\n";

    @Override
    public String convertToDatabaseColumn(List<String> list) {
        return (list == null || list.isEmpty()) ? null : String.join(SEPARATOR, list);
    }

    @Override
    public List<String> convertToEntityAttribute(String data) {
        return (data == null || data.isBlank())
                ? new ArrayList<>()
                : new ArrayList<>(Arrays.asList(data.split(SEPARATOR)));
    }
}