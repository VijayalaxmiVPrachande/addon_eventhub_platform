package com.addon.event_management.service;

import com.addon.event_management.dto.PublicRegisterRequest;
import com.addon.event_management.dto.RegistrationConfirmationResponse;
import com.addon.event_management.entity.*;
import com.addon.event_management.exception.ApiException;
import com.addon.event_management.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;

import java.time.*;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PublicRegistrationServiceTest {

    @Mock private EventRepository eventRepository;
    @Mock private TicketCategoryRepository ticketRepository;
    @Mock private FormFieldRepository formFieldRepository;
    @Mock private RegistrationRepository registrationRepository;
    @Mock private RegistrationAnswerRepository answerRepository;
    @Mock private ApplicationEventPublisher eventPublisher;

    private PublicRegistrationService service;
    private Event event;
    private TicketCategory ticket;

    @BeforeEach
    void setUp() {
        Clock fixedClock = Clock.fixed(Instant.parse("2026-12-10T10:00:00Z"), ZoneId.of("Asia/Kolkata"));
        service = new PublicRegistrationService(
                eventRepository, ticketRepository, formFieldRepository,
                registrationRepository, answerRepository, eventPublisher, fixedClock
        );

        Organization org = Organization.builder()
                .id(1L).name("Tech Club").email("club@test.com").phone("9876543210")
                .passwordHash("hash").role(Role.ORG).active(true).build();

        event = new Event();
        event.setId(10L);
        event.setOrganization(org);
        event.setName("TechFest 2026");
        event.setSlug("techfest-2026");
        event.setEventDate(LocalDate.of(2026, 12, 20));
        event.setStartTime(LocalTime.of(9, 0));
        event.setEndTime(LocalTime.of(17, 0));
        event.setMode(EventMode.OFFLINE);
        event.setVenue("Main Hall");
        event.setStatus(EventStatus.PUBLISHED);
        event.setMaxRegistrations(50);

        ticket = new TicketCategory();
        ticket.setId(100L);
        ticket.setEvent(event);
        ticket.setName("General");
        ticket.setQuantity(10);

        when(eventRepository.findBySlug("techfest-2026")).thenReturn(Optional.of(event));
        when(eventRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(event));
        when(ticketRepository.findByIdAndEventIdForUpdate(100L, 10L)).thenReturn(Optional.of(ticket));
    }

    @Test
    void register_succeeds_whenValid() {
        when(registrationRepository.countByEvent_Id(10L)).thenReturn(2L);
        when(registrationRepository.countByTicketCategory_Id(100L)).thenReturn(2L);
        when(registrationRepository.existsByEvent_IdAndEmailIgnoreCase(10L, "alice@example.com")).thenReturn(false);
        when(formFieldRepository.findByEvent_IdOrderBySortOrderAsc(10L)).thenReturn(List.of());
        when(registrationRepository.existsByRegistrationCode(any())).thenReturn(false);
        when(registrationRepository.saveAndFlush(any(Registration.class))).thenAnswer(inv -> {
            Registration r = inv.getArgument(0);
            r.setId(55L);
            return r;
        });

        RegistrationConfirmationResponse res = service.register("techfest-2026",
                new PublicRegisterRequest(100L, "Alice", "Alice@Example.com", Map.of()));

        assertTrue(res.registrationCode().startsWith("EVT-"));
        assertEquals("alice@example.com", res.attendeeEmail());
        assertEquals("General", res.ticketCategory());
        verify(eventPublisher).publishEvent(any(Object.class));
    }

    @Test
    void register_rejects_whenTicketSoldOut() {
        when(registrationRepository.countByEvent_Id(10L)).thenReturn(10L);
        when(registrationRepository.countByTicketCategory_Id(100L)).thenReturn(10L);

        ApiException ex = assertThrows(ApiException.class, () ->
                service.register("techfest-2026", new PublicRegisterRequest(100L, "Bob", "bob@example.com", Map.of())));

        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        verify(registrationRepository, never()).saveAndFlush(any());
    }

    @Test
    void register_rejects_whenDuplicateEmail() {
        when(registrationRepository.countByEvent_Id(10L)).thenReturn(1L);
        when(registrationRepository.countByTicketCategory_Id(100L)).thenReturn(1L);
        when(registrationRepository.existsByEvent_IdAndEmailIgnoreCase(10L, "dup@example.com")).thenReturn(true);

        ApiException ex = assertThrows(ApiException.class, () ->
                service.register("techfest-2026", new PublicRegisterRequest(100L, "Dup", "DUP@example.com", Map.of())));

        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        verify(registrationRepository, never()).saveAndFlush(any());
    }

    @Test
    void register_rejects_invalidDropdownOptionAndUnknownField() {
        FormField dropdown = new FormField();
        dropdown.setId(5L);
        dropdown.setLabel("T-Shirt Size");
        dropdown.setFieldType(FormFieldType.DROPDOWN);
        dropdown.setRequired(true);
        dropdown.setOptions(List.of("S", "M", "L"));

        when(registrationRepository.countByEvent_Id(10L)).thenReturn(0L);
        when(registrationRepository.countByTicketCategory_Id(100L)).thenReturn(0L);
        when(registrationRepository.existsByEvent_IdAndEmailIgnoreCase(any(), any())).thenReturn(false);
        when(formFieldRepository.findByEvent_IdOrderBySortOrderAsc(10L)).thenReturn(List.of(dropdown));

        ApiException invalidOpt = assertThrows(ApiException.class, () ->
                service.register("techfest-2026", new PublicRegisterRequest(100L, "Eve", "eve@example.com", Map.of(5L, "XXL"))));
        assertEquals(HttpStatus.BAD_REQUEST, invalidOpt.getStatus());
        assertNotNull(invalidOpt.getErrors());
        assertTrue(invalidOpt.getErrors().containsKey("answers.5"));

        ApiException unknownField = assertThrows(ApiException.class, () ->
                service.register("techfest-2026", new PublicRegisterRequest(100L, "Eve", "eve@example.com", Map.of(999L, "hack"))));
        assertEquals(HttpStatus.BAD_REQUEST, unknownField.getStatus());
    }
}
