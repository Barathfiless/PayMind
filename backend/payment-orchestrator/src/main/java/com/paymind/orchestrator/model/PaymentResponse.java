package com.paymind.orchestrator.model;

import lombok.*;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PaymentResponse {
    private UUID transactionId;
    private String decision;
    private Double confidenceScore;
    private Double riskScore;
    private Double fraudProbability;
    private Double behavioralScore;
    private List<String> reasonCodes;
    private Map<String, Object> explanation;
    private String recommendedAction;
    private Double processingTimeMs;
    private String status;
    private String message;
}
