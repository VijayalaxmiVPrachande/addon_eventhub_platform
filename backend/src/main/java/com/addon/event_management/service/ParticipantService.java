package com.addon.event_management.service;

import com.addon.event_management.dto.*;
import com.addon.event_management.entity.Event;
import com.addon.event_management.entity.FormField;
import com.addon.event_management.entity.Registration;
import com.addon.event_management.entity.RegistrationAnswer;
import com.addon.event_management.exception.ApiException;
import com.addon.event_management.repository.FormFieldRepository;
import com.addon.event_management.repository.RegistrationAnswerRepository;
import com.addon.event_management.repository.RegistrationRepository;
import com.addon.event_management.repository.TicketCategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class ParticipantService {

    private final EventService eventService;
    private final RegistrationRepository registrationRepository;
    private final RegistrationAnswerRepository answerRepository;
    private final TicketCategoryRepository ticketRepository;
    private final FormFieldRepository formFieldRepository;

    @Transactional(readOnly = true)
    public ParticipantPageResponse list(Long orgId, Long eventId, String search, Long ticketId,
                                        LocalDate from, LocalDate to, int page, int size) {
        Event event = eventService.findOwned(orgId, eventId);
        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), 100);

        String cleanSearch = (search == null || search.isBlank()) ? null : search.trim();
        LocalDateTime fromDt = from != null ? from.atStartOfDay() : null;
        LocalDateTime toDt = to != null ? to.atTime(LocalTime.MAX) : null;

        Page<Registration> result = registrationRepository.searchByEvent(
                eventId, cleanSearch, ticketId, fromDt, toDt, PageRequest.of(safePage, safeSize));

        List<ParticipantSummaryResponse> content = result.getContent().stream()
                .map(r -> new ParticipantSummaryResponse(
                        r.getId(),
                        r.getRegistrationCode(),
                        r.getName(),
                        r.getEmail(),
                        r.getPhone(),
                        r.getTicketCategory() != null ? r.getTicketCategory().getName() : "General",
                        r.getCreatedAt()
                )).toList();

        List<TicketResponse> ticketBreakdown = ticketRepository.findByEvent_IdOrderByIdAsc(eventId)
                .stream().map(t -> {
                    long reg = registrationRepository.countByTicketCategory_Id(t.getId());
                    return new TicketResponse(t.getId(), t.getName(), t.getQuantity(), reg, Math.max(0, t.getQuantity() - reg));
                }).toList();

        long totalEventReg = registrationRepository.countByEvent_Id(eventId);
        Long seatsRemaining = event.getMaxRegistrations() == null
                ? null
                : Math.max(0, event.getMaxRegistrations() - totalEventReg);

        List<ParticipantPageResponse.DailyCount> daily = computeDailyCounts(eventId);

        return new ParticipantPageResponse(
                content,
                result.getNumber(),
                result.getSize(),
                result.getTotalElements(),
                result.getTotalPages(),
                totalEventReg,
                seatsRemaining,
                ticketBreakdown,
                daily
        );
    }

    @Transactional(readOnly = true)
    public ParticipantDetailResponse getDetail(Long orgId, Long eventId, Long registrationId) {
        eventService.findOwned(orgId, eventId);
        Registration reg = registrationRepository.findByIdAndEvent_Id(registrationId, eventId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Participant not found"));
        List<ParticipantDetailResponse.AnswerItem> answers = answerRepository.findByRegistration_Id(reg.getId())
                .stream()
                .map(a -> new ParticipantDetailResponse.AnswerItem(a.getFieldLabel(), a.getValue()))
                .toList();

        return new ParticipantDetailResponse(
                reg.getId(),
                reg.getRegistrationCode(),
                reg.getName(),
                reg.getEmail(),
                reg.getPhone(),
                reg.getTicketCategory() != null ? reg.getTicketCategory().getName() : "General",
                reg.getCreatedAt(),
                answers
        );
    }

    @Transactional(readOnly = true)
    public byte[] exportCsv(Long orgId, Long eventId, String search, Long ticketId, LocalDate from, LocalDate to) {
        eventService.findOwned(orgId, eventId);

        String cleanSearch = (search == null || search.isBlank()) ? null : search.trim();
        LocalDateTime fromDt = from != null ? from.atStartOfDay() : null;
        LocalDateTime toDt = to != null ? to.atTime(LocalTime.MAX) : null;

        List<Registration> registrations = registrationRepository.searchAllByEvent(
                eventId, cleanSearch, ticketId, fromDt, toDt);

        List<FormField> fields = formFieldRepository.findByEvent_IdOrderBySortOrderAsc(eventId);
        List<Long> regIds = registrations.stream().map(Registration::getId).toList();

        Map<Long, Map<Long, String>> answersByReg = new HashMap<>();
        if (!regIds.isEmpty()) {
            for (RegistrationAnswer ans : answerRepository.findByRegistration_IdIn(regIds)) {
                if (ans.getFormField() != null) {
                    answersByReg
                            .computeIfAbsent(ans.getRegistration().getId(), k -> new HashMap<>())
                            .put(ans.getFormField().getId(), ans.getValue());
                }
            }
        }

        StringBuilder sb = new StringBuilder("\uFEFF");
        List<String> headers = new ArrayList<>(List.of(
                "Registration Code", "Name", "Email", "Phone", "Ticket Category", "Registered At"
        ));
        for (FormField f : fields) {
            headers.add(f.getLabel());
        }
        appendCsvRow(sb, headers);

        for (Registration r : registrations) {
            List<String> row = new ArrayList<>();
            row.add(r.getRegistrationCode());
            row.add(r.getName());
            row.add(r.getEmail());
            row.add(r.getPhone() != null ? r.getPhone() : "");
            row.add(r.getTicketCategory() != null ? r.getTicketCategory().getName() : "General");
            row.add(r.getCreatedAt().toString());
            Map<Long, String> regAns = answersByReg.getOrDefault(r.getId(), Map.of());
            for (FormField f : fields) {
                row.add(regAns.getOrDefault(f.getId(), ""));
            }
            appendCsvRow(sb, row);
        }

        return sb.toString().getBytes(StandardCharsets.UTF_8);
    }

    private List<ParticipantPageResponse.DailyCount> computeDailyCounts(Long eventId) {
        List<Registration> all = registrationRepository.findByEvent_IdOrderByCreatedAtAsc(eventId);
        Map<String, Long> byDay = new LinkedHashMap<>();
        for (Registration r : all) {
            String day = r.getCreatedAt().toLocalDate().toString();
            byDay.merge(day, 1L, Long::sum);
        }
        return byDay.entrySet().stream()
                .map(e -> new ParticipantPageResponse.DailyCount(e.getKey(), e.getValue()))
                .toList();
    }

    private void appendCsvRow(StringBuilder sb, List<String> cells) {
        for (int i = 0; i < cells.size(); i++) {
            if (i > 0) sb.append(',');
            sb.append(escapeCsvCell(cells.get(i)));
        }
        sb.append("\r\n");
    }

    /** Neutralize spreadsheet formula injection and quote cells safely for RFC 4180 CSV. */
    private String escapeCsvCell(String raw) {
        String val = raw == null ? "" : raw;
        if (!val.isEmpty()) {
            char first = val.charAt(0);
            boolean isPurePhone = val.matches("^\\+[0-9\\s()-]{7,20}$");
            if (!isPurePhone && (first == '=' || first == '+' || first == '-' || first == '@' || first == '\t' || first == '\r')) {
                val = "'" + val;
            }
        }
        return "\"" + val.replace("\"", "\"\"") + "\"";
    }
}
