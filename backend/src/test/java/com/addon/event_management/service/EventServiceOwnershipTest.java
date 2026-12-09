package com.addon.event_management.service;

import com.addon.event_management.exception.ApiException;
import com.addon.event_management.repository.EventRepository;
import com.addon.event_management.repository.OrganizationRepository;
import com.addon.event_management.repository.RegistrationRepository;
import com.addon.event_management.repository.TicketCategoryRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

import java.time.Clock;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EventServiceOwnershipTest {

    @Mock private EventRepository eventRepository;
    @Mock private OrganizationRepository organizationRepository;
    @Mock private RegistrationRepository registrationRepository;
    @Mock private TicketCategoryRepository ticketCategoryRepository;
    @Mock private FileStorageService fileStorageService;
    @Mock private Clock clock;

    @InjectMocks
    private EventService eventService;

    @Test
    void findOwned_returns404_whenEventBelongsToAnotherOrganization() {
        when(eventRepository.findByIdAndOrganization_Id(10L, 999L)).thenReturn(Optional.empty());

        ApiException ex = assertThrows(ApiException.class, () -> eventService.findOwned(999L, 10L));

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatus());
        assertEquals("Event not found", ex.getMessage());
    }
}
