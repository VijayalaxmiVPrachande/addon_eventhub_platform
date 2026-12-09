package com.addon.event_management.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

@Entity
@Table(name = "registration_answers", indexes = @Index(name = "idx_ra_reg", columnList = "registration_id"))
@Getter
@Setter
@NoArgsConstructor
public class RegistrationAnswer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    @JoinColumn(name = "registration_id", nullable = false)
    private Registration registration;

    @ManyToOne(fetch = FetchType.LAZY)
    @OnDelete(action = OnDeleteAction.SET_NULL)
    @JoinColumn(name = "form_field_id")
    private FormField formField;

    /** Snapshot of the field label at submission time so answers stay readable if the field is edited/deleted. */
    @Column(nullable = false, length = 150)
    private String fieldLabel;

    @Column(columnDefinition = "TEXT")
    private String value;
}
