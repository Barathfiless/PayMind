package com.paymind.userbudget.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;
import org.hibernate.annotations.GenericGenerator;

import java.math.BigDecimal;
import java.time.ZonedDateTime;
import java.util.UUID;

@Entity
@Table(name = "users")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class User {

    @Id
    @GeneratedValue(generator = "UUID")
    @GenericGenerator(name = "UUID", strategy = "org.hibernate.id.UUIDGenerator")
    @Column(updatable = false, nullable = false)
    private UUID id;

    @Email
    @Column(unique = true, nullable = false)
    private String email;

    @NotBlank
    @Column(name = "full_name", nullable = false)
    private String fullName;

    private String phone;

    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @Column(name = "risk_profile", length = 50)
    @Enumerated(EnumType.STRING)
    @Builder.Default
    private RiskProfile riskProfile = RiskProfile.MEDIUM;

    @Column(name = "monthly_income", precision = 15, scale = 2)
    @Builder.Default
    private BigDecimal monthlyIncome = BigDecimal.ZERO;

    @Column(name = "account_balance", precision = 15, scale = 2)
    @Builder.Default
    private BigDecimal accountBalance = BigDecimal.ZERO;

    @Builder.Default
    @Column(name = "is_active")
    private Boolean isActive = true;

    @Column(name = "created_at", updatable = false)
    @Builder.Default
    private ZonedDateTime createdAt = ZonedDateTime.now();

    @Column(name = "updated_at")
    @Builder.Default
    private ZonedDateTime updatedAt = ZonedDateTime.now();

    @PreUpdate
    public void onUpdate() { this.updatedAt = ZonedDateTime.now(); }

    public enum RiskProfile { LOW, MEDIUM, HIGH }
}
