package com.addon.event_management.service;

import com.addon.event_management.dto.FormFieldRequest;
import com.addon.event_management.dto.FormFieldResponse;
import com.addon.event_management.entity.Event;
import com.addon.event_management.entity.FormField;
import com.addon.event_management.entity.FormFieldType;
import com.addon.event_management.exception.ApiException;
import com.addon.event_management.repository.FormFieldRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@RequiredArgsConstructor
public class FormFieldService {

    private static final int MAX_FIELDS = 25;

    private final EventService eventService;
    private final FormFieldRepository fieldRepository;

    @Transactional(readOnly = true)
    public List<FormFieldResponse> list(Long orgId, Long eventId) {
        eventService.findOwned(orgId, eventId);
        return responses(eventId);
    }

    @Transactional
    public List<FormFieldResponse> create(Long orgId, Long eventId, FormFieldRequest req) {
        Event event = eventService.findOwned(orgId, eventId);
        List<FormField> existing = fieldRepository.findByEvent_IdOrderBySortOrderAsc(eventId);
        if (existing.size() >= MAX_FIELDS) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "You can add at most " + MAX_FIELDS + " fields");
        }
        FormField field = new FormField();
        field.setEvent(event);
        apply(field, req);
        field.setSortOrder(existing.stream().mapToInt(FormField::getSortOrder).max().orElse(-1) + 1);
        fieldRepository.save(field);
        return responses(eventId);
    }

    @Transactional
    public List<FormFieldResponse> update(Long orgId, Long eventId, Long fieldId, FormFieldRequest req) {
        eventService.findOwned(orgId, eventId);
        FormField field = fieldRepository.findByIdAndEvent_Id(fieldId, eventId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Field not found"));
        apply(field, req);
        fieldRepository.save(field);
        return responses(eventId);
    }

    @Transactional
    public List<FormFieldResponse> delete(Long orgId, Long eventId, Long fieldId) {
        eventService.findOwned(orgId, eventId);
        FormField field = fieldRepository.findByIdAndEvent_Id(fieldId, eventId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Field not found"));
        fieldRepository.delete(field);
        return responses(eventId);
    }

    @Transactional
    public List<FormFieldResponse> reorder(Long orgId, Long eventId, List<Long> ids) {
        eventService.findOwned(orgId, eventId);
        List<FormField> fields = fieldRepository.findByEvent_IdOrderBySortOrderAsc(eventId);
        Set<Long> requested = new HashSet<>(ids);
        Set<Long> actual = new HashSet<>();
        fields.forEach(f -> actual.add(f.getId()));
        if (requested.size() != ids.size() || !requested.equals(actual)) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "The order must list every field of this event exactly once");
        }
        Map<Long, FormField> byId = new HashMap<>();
        fields.forEach(f -> byId.put(f.getId(), f));
        for (int i = 0; i < ids.size(); i++) {
            byId.get(ids.get(i)).setSortOrder(i);
        }
        fieldRepository.saveAll(fields);
        return responses(eventId);
    }

    // ---- helpers ----

    private List<FormFieldResponse> responses(Long eventId) {
        return fieldRepository.findByEvent_IdOrderBySortOrderAsc(eventId).stream()
                .map(f -> new FormFieldResponse(f.getId(), f.getLabel(), f.getFieldType(),
                        f.isRequired(), new ArrayList<>(f.getOptions()), f.getSortOrder()))
                .toList();
    }

    private void apply(FormField field, FormFieldRequest req) {
        field.setLabel(req.label().trim());
        field.setFieldType(req.type());
        field.setRequired(req.required());
        field.setOptions(cleanOptions(req.type(), req.options()));
    }

    private List<String> cleanOptions(FormFieldType type, List<String> raw) {
        if (!type.hasOptions())
            return new ArrayList<>();

        List<String> cleaned = new ArrayList<>();
        Set<String> seen = new HashSet<>();
        if (raw != null) {
            for (String option : raw) {
                if (option == null)
                    continue;
                String o = option.trim();
                if (o.isEmpty())
                    continue;
                if (o.length() > 100) {
                    throw new ApiException(HttpStatus.BAD_REQUEST, "Each option must be at most 100 characters");
                }
                if (o.contains("\n") || o.contains("\r")) {
                    throw new ApiException(HttpStatus.BAD_REQUEST, "Options must be a single line");
                }
                if (!seen.add(o.toLowerCase())) {
                    throw new ApiException(HttpStatus.BAD_REQUEST, "Options must be unique: \"" + o + "\" is repeated");
                }
                cleaned.add(o);
            }
        }
        int min = (type == FormFieldType.CHECKBOX) ? 1 : 2;
        if (cleaned.size() < min) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Add at least " + min + " option" + (min > 1 ? "s" : "") + " for this field type");
        }
        return cleaned;
    }
}