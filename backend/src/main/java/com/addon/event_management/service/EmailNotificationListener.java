package com.addon.event_management.service;

import com.addon.event_management.dto.RegistrationConfirmationResponse;
import com.addon.event_management.dto.RegistrationConfirmedEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Slf4j
@Component
@RequiredArgsConstructor
public class EmailNotificationListener {

    private final ObjectProvider<JavaMailSender> mailSenderProvider;

    @Value("${spring.mail.host:}")
    private String mailHost;

    @Value("${app.mail.from:noreply@eventplatform.com}")
    private String fromAddress;

    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onRegistrationConfirmed(RegistrationConfirmedEvent event) {
        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender == null || mailHost == null || mailHost.isBlank()) {
            return;
        }
        RegistrationConfirmationResponse c = event.confirmation();
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom(fromAddress);
            msg.setTo(c.attendeeEmail());
            msg.setSubject("Registration Confirmed: " + c.eventName() + " (" + c.registrationCode() + ")");
            msg.setText("""
                    Hi %s,

                    Your registration for %s is confirmed!

                    Registration ID: %s
                    Ticket Category: %s
                    Date: %s
                    Time: %s - %s
                    Location: %s

                    Please keep your registration ID handy for event check-in.
                    """.formatted(
                    c.attendeeName(),
                    c.eventName(),
                    c.registrationCode(),
                    c.ticketCategory(),
                    c.eventDate(),
                    c.startTime(),
                    c.endTime(),
                    c.venue()
            ));
            mailSender.send(msg);
        } catch (Exception ex) {
            log.warn("Failed to send confirmation email for registration {}: {}",
                    c.registrationCode(), ex.getMessage());
        }
    }
}
