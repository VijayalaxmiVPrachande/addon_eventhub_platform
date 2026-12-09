package com.addon.event_management.repository;

import com.addon.event_management.entity.RegistrationAnswer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RegistrationAnswerRepository extends JpaRepository<RegistrationAnswer, Long> {

    List<RegistrationAnswer> findByRegistration_Id(Long registrationId);

    List<RegistrationAnswer> findByRegistration_IdIn(List<Long> registrationIds);
}
