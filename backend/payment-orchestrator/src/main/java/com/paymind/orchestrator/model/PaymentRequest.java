package com.paymind.orchestrator.model;

import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PaymentRequest {

    @NotBlank(message = "User ID is required")
    private String userId;

    @NotNull(message = "Amount is required")
    @DecimalMin(value = "0.01", message = "Amount must be greater than 0")
    private BigDecimal amount;

    @Builder.Default
    private String currency = "USD";

    @NotBlank(message = "Recipient is required")
    private String recipient;

    private String category;

    @NotNull(message = "Payment method is required")
    private Transaction.PaymentMethod paymentMethod;

    private String description;
    private String location;
    private String ipAddress;
    private String deviceFingerprint;
    private String idempotencyKey;

    // Context for AI analysis
    private BigDecimal accountBalance;
    private BigDecimal monthlyIncome;
    private BigDecimal avgTransactionAmount;
    private Double budgetUtilization;
    private Integer transactionHour;
    private Boolean isNewRecipient;
    private Integer recentTransactionCount;
}
