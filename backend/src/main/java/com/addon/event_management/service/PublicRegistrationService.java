package com.addon.event_management.service;

import com.addon.event_management.dto.PublicRegisterRequest;
import com.addon.event_management.dto.RegistrationConfirmationResponse;
import com.addon.event_management.dto.RegistrationConfirmedEvent;
import com.addon.event_management.entity.*;
import com.addon.event_management.exception.ApiException;
import com.addon.event_management.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class PublicRegistrationService {

    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");
    private static final Pattern PHONE_PATTERN = Pattern.compile("^\\+?[0-9]{10,15}$");
    private static final String CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final SecureRandom RANDOM = new SecureRandom();

    private final EventRepository eventRepository;
    private final TicketCategoryRepository ticketRepository;
    private final FormFieldRepository formFieldRepository;
    private final RegistrationRepository registrationRepository;
    private final RegistrationAnswerRepository answerRepository;
    private final ApplicationEventPublisher eventPublisher;
    private final Clock clock;

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public RegistrationConfirmationResponse register(String slug, PublicRegisterRequest req) {
        Event event = eventRepository.findBySlug(slug)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Event not found"));

        if (event.isTakenDown() || !event.getOrganization().isActive()
                || event.getStatus() == EventStatus.DRAFT || event.getStatus() == EventStatus.UNPUBLISHED) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Event not found");
        }

        // Lock event first, then ticket category, so concurrent registrations cannot oversell
        // either the event-wide cap or the category capacity.
        event = eventRepository.findByIdForUpdate(event.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Event not found"));

        if (event.getStatus() == EventStatus.CANCELLED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "This event has been cancelled");
        }
        if (event.isRegistrationClosed()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Registrations are closed for this event");
        }

        LocalDateTime now = LocalDateTime.now(clock);
        if (event.getRegistrationStart() != null && now.isBefore(event.getRegistrationStart())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Registrations have not started yet");
        }
        if (event.getRegistrationEnd() != null && now.isAfter(event.getRegistrationEnd())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Registrations have ended");
        }
        if (event.getRegistrationEnd() == null
                && LocalDateTime.of(event.getEventDate(), event.getEndTime()).isBefore(now)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "This event has already ended");
        }

        TicketCategory ticket = ticketRepository.findByIdAndEventIdForUpdate(req.ticketCategoryId(), event.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Selected ticket category is invalid"));

        if (event.getMaxRegistrations() != null) {
            long totalReg = registrationRepository.countByEvent_Id(event.getId());
            if (totalReg >= event.getMaxRegistrations()) {
                throw new ApiException(HttpStatus.CONFLICT, "This event has reached its maximum capacity");
            }
        }

        long ticketReg = registrationRepository.countByTicketCategory_Id(ticket.getId());
        if (ticketReg >= ticket.getQuantity()) {
            throw new ApiException(HttpStatus.CONFLICT, "Selected ticket category is sold out");
        }

        String normalizedEmail = req.email().trim().toLowerCase();
        if (registrationRepository.existsByEvent_IdAndEmailIgnoreCase(event.getId(), normalizedEmail)) {
            throw new ApiException(HttpStatus.CONFLICT, "This email is already registered for this event");
        }

        List<FormField> fields = formFieldRepository.findByEvent_IdOrderBySortOrderAsc(event.getId());
        Map<Long, String> validatedValues = validateAnswers(fields, req.answers());

        Registration registration = new Registration();
        registration.setEvent(event);
        registration.setTicketCategory(ticket);
        registration.setRegistrationCode(generateUniqueCode());
        registration.setName(req.name().trim());
        registration.setEmail(normalizedEmail);
        registration.setPhone(extractPhone(fields, validatedValues));

        try {
            registration = registrationRepository.saveAndFlush(registration);
        } catch (DataIntegrityViolationException ex) {
            throw new ApiException(HttpStatus.CONFLICT, "This email is already registered for this event");
        }

        List<RegistrationAnswer> answerEntities = new ArrayList<>();
        for (FormField field : fields) {
            String value = validatedValues.get(field.getId());
            if (value == null || value.isEmpty()) continue;
            RegistrationAnswer ans = new RegistrationAnswer();
            ans.setRegistration(registration);
            ans.setFormField(field);
            ans.setFieldLabel(field.getLabel());
            ans.setValue(value);
            answerEntities.add(ans);
        }
        if (!answerEntities.isEmpty()) {
            answerRepository.saveAll(answerEntities);
        }

        RegistrationConfirmationResponse confirmation = toConfirmation(registration, event, ticket);
        eventPublisher.publishEvent(new RegistrationConfirmedEvent(confirmation));
        return confirmation;
    }

    @Transactional(readOnly = true)
    public RegistrationConfirmationResponse getConfirmation(String code) {
        Registration reg = registrationRepository.findByRegistrationCode(code.trim().toUpperCase())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Registration not found"));
        Event event = reg.getEvent();
        if (event.isTakenDown() || !event.getOrganization().isActive()) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Registration not found");
        }
        return toConfirmation(reg, event, reg.getTicketCategory());
    }

    // ---- validation helpers ----

    private Map<Long, String> validateAnswers(List<FormField> fields, Map<Long, Object> rawAnswers) {
        Map<Long, Object> provided = rawAnswers == null ? Map.of() : rawAnswers;
        Map<Long, FormField> fieldById = new HashMap<>();
        for (FormField f : fields) {
            fieldById.put(f.getId(), f);
        }

        for (Long key : provided.keySet()) {
            if (!fieldById.containsKey(key)) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Unknown form field: " + key);
            }
        }

        Map<String, String> errors = new LinkedHashMap<>();
        Map<Long, String> cleaned = new LinkedHashMap<>();

        for (FormField field : fields) {
            Object raw = provided.get(field.getId());
            String key = "answers." + field.getId();

            if (field.getFieldType() == FormFieldType.CHECKBOX) {
                List<String> selected = parseCheckboxList(raw, field.getLabel(), errors, key);
                if (field.isRequired() && selected.isEmpty()) {
                    errors.putIfAbsent(key, field.getLabel() + " is required");
                    continue;
                }
                if (!selected.isEmpty()) {
                    Set<String> allowed = new HashSet<>(field.getOptions());
                    for (String opt : selected) {
                        if (!allowed.contains(opt)) {
                            errors.putIfAbsent(key, "Invalid option selected for " + field.getLabel());
                            break;
                        }
                    }
                    cleaned.put(field.getId(), String.join(", ", selected));
                }
                continue;
            }

            String val = raw == null ? "" : raw.toString().trim();
            if (field.isRequired() && val.isEmpty()) {
                errors.putIfAbsent(key, field.getLabel() + " is required");
                continue;
            }
            if (val.isEmpty()) continue;

            String err = validateScalarField(field, val);
            if (err != null) {
                errors.putIfAbsent(key, err);
            } else {
                cleaned.put(field.getId(), val);
            }
        }

        if (!errors.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Please fix the highlighted form errors", errors);
        }
        return cleaned;
    }

    private List<String> parseCheckboxList(Object raw, String label, Map<String, String> errors, String key) {
        if (raw == null) return List.of();
        if (!(raw instanceof List<?> list)) {
            errors.putIfAbsent(key, label + " must be a list of options");
            return List.of();
        }
        List<String> out = new ArrayList<>();
        for (Object item : list) {
            if (item != null) {
                String s = item.toString().trim();
                if (!s.isEmpty()) out.add(s);
            }
        }
        return out;
    }

    private String validateScalarField(FormField field, String val) {
        return switch (field.getFieldType()) {
            case TEXT -> val.length() > 500 ? field.getLabel() + " must be at most 500 characters" : null;
            case TEXTAREA -> val.length() > 2000 ? field.getLabel() + " must be at most 2000 characters" : null;
            case EMAIL -> (!EMAIL_PATTERN.matcher(val).matches() || val.length() > 150)
                    ? "Enter a valid email for " + field.getLabel() : null;
            case PHONE -> !PHONE_PATTERN.matcher(val.replaceAll("[\\s()-]", "")).matches()
                    ? field.getLabel() + " must be 10-15 digits (optional +)" : null;
            case NUMBER -> {
                try {
                    new BigDecimal(val);
                    yield null;
                } catch (NumberFormatException e) {
                    yield field.getLabel() + " must be a valid number";
                }
            }
            case DATE -> {
                try {
                    LocalDate.parse(val);
                    yield null;
                } catch (Exception e) {
                    yield field.getLabel() + " must be a valid date (YYYY-MM-DD)";
                }
            }
            case DROPDOWN, RADIO -> !field.getOptions().contains(val)
                    ? "Select a valid option for " + field.getLabel() : null;
            case CHECKBOX -> null;
        };
    }

    private String extractPhone(List<FormField> fields, Map<Long, String> values) {
        for (FormField f : fields) {
            if (f.getFieldType() == FormFieldType.PHONE) {
                String v = values.get(f.getId());
                if (v != null && !v.isEmpty()) return v;
            }
        }
        return null;
    }

    private String generateUniqueCode() {
        for (int attempt = 0; attempt < 10; attempt++) {
            StringBuilder sb = new StringBuilder("EVT-");
            for (int i = 0; i < 8; i++) {
                sb.append(CODE_CHARS.charAt(RANDOM.nextInt(CODE_CHARS.length())));
            }
            String code = sb.toString();
            if (!registrationRepository.existsByRegistrationCode(code)) {
                return code;
            }
        }
        return "EVT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

    private RegistrationConfirmationResponse toConfirmation(Registration reg, Event event, TicketCategory ticket) {
        return new RegistrationConfirmationResponse(
                reg.getRegistrationCode(),
                event.getName(),
                event.getSlug(),
                event.getEventDate(),
                event.getStartTime(),
                event.getEndTime(),
                event.getMode(),
                event.getVenue(),
                ticket != null ? ticket.getName() : "General",
                reg.getName(),
                reg.getEmail(),
                reg.getCreatedAt()
        );
    }
}
