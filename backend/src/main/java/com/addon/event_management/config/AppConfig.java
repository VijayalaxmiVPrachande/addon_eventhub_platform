package com.addon.event_management.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;
import java.time.ZoneId;
import java.util.TimeZone;

@Configuration
public class AppConfig {

    @Bean
    public Clock appClock(@Value("${app.timezone:Asia/Kolkata}") String timezone) {
        ZoneId zoneId = ZoneId.of(timezone);
        TimeZone.setDefault(TimeZone.getTimeZone(zoneId));
        return Clock.system(zoneId);
    }
}
