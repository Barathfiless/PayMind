package com.paymind.decision.service;

import com.paymind.decision.kafka.DecisionEventProducer;
import com.paymind.decision.model.DecisionLog;
import com.paymind.decision.repository.DecisionLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.*;

@Service
@Slf4j
@RequiredArgsConstructor
public class DecisionService {

    private final DecisionLogRepository decisionLogRepository;
    private final DecisionEventProducer decisionEventProducer;
    private final RestTemplate restTemplate;

    @Value("${ai-engine.url:http://ai-engine:8000}")
    private String aiEngineUrl;

    /**
     * Process a decision for an incoming payment_initiated Kafka event.
     * 1. Call AI Engine to get decision
     * 2. Persist decision log
     * 3. Publish decision_generated Kafka event
     */
    @SuppressWarnings("unchecked")
    public void processDecision(Map<String, Object> event, int partition, long offset) {
        String transactionId = (String) event.get("transactionId");
        String userId = (String) event.get("userId");

        log.info("Processing decision for txn: {} user: {}", transactionId, userId);

        // Call AI Engine
        Map<String, Object> aiResult = callAiEngine(transactionId, event);
        String decision = (String) aiResult.getOrDefault("decision", "APPROVE");

        // Persist Decision Log
        DecisionLog log_entry = DecisionLog.builder()
                .transactionId(UUID.fromString(transactionId))
                .userId(UUID.fromString(userId))
                .decisionType(DecisionLog.DecisionType.valueOf(decision))
                .confidenceScore(toDouble(aiResult.get("confidence_score")))
                .riskScore(toDouble(aiResult.get("risk_score")))
                .behavioralScore(toDouble(aiResult.get("behavioral_score")))
                .fraudProbability(toDouble(aiResult.get("fraud_probability")))
                .reasonCodes(toStringList(aiResult.get("reason_codes")))
                .explanation(toMap(aiResult.get("explanation")))
                .processingTimeMs(toInt(aiResult.get("processing_time_ms")))
                .kafkaTopic("payment_initiated")
                .kafkaOffset(offset)
                .build();

        decisionLogRepository.save(log_entry);
        log.info("Decision log saved for txn: {} | Decision: {}", transactionId, decision);

        // Publish to decision_generated
        Map<String, Object> decisionPayload = new HashMap<>(aiResult);
        decisionPayload.put("decision", decision);
        decisionPayload.put("transactionId", transactionId);
        decisionPayload.put("userId", userId);
        decisionEventProducer.publishDecisionGenerated(transactionId, decisionPayload);
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> callAiEngine(String transactionId, Map<String, Object> event) {
        try {
            Map<String, Object> payload = new HashMap<>();
            payload.put("transaction_id", transactionId);
            payload.put("user_id", event.get("userId"));
            payload.put("amount", event.get("amount"));
            payload.put("currency", event.get("currency"));
            payload.put("recipient", event.get("recipient"));
            payload.put("category", event.get("category"));
            payload.put("payment_method", event.getOrDefault("paymentMethod", "CREDIT_CARD"));
            payload.put("location", event.get("location"));
            payload.put("account_balance", event.get("accountBalance"));
            payload.put("monthly_income", event.get("monthlyIncome"));
            payload.put("avg_transaction_amount", event.get("avgTransactionAmount"));
            payload.put("budget_utilization", event.get("budgetUtilization"));
            payload.put("transaction_hour", event.get("transactionHour"));
            payload.put("is_new_recipient", event.get("isNewRecipient"));
            payload.put("recent_transaction_count", event.get("recentTransactionCount"));

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            ResponseEntity<Map> response = restTemplate.postForEntity(
                    aiEngineUrl + "/api/v1/analyze",
                    new HttpEntity<>(payload, headers),
                    Map.class
            );

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                return response.getBody();
            }

        } catch (Exception e) {
            log.error("AI Engine unavailable for txn {}: {}", transactionId, e.getMessage());
        }

        // Fallback
        return Map.of("decision", "APPROVE", "confidence_score", 0.5,
                "risk_score", 0.3, "fraud_probability", 0.1,
                "behavioral_score", 0.2, "reason_codes", List.of("FALLBACK"));
    }

    private Double toDouble(Object v) {
        if (v instanceof Number n) return n.doubleValue(); return null;
    }
    private Integer toInt(Object v) {
        if (v instanceof Number n) return n.intValue(); return null;
    }
    @SuppressWarnings("unchecked")
    private List<String> toStringList(Object v) {
        if (v instanceof List<?> l) return (List<String>) l; return List.of();
    }
    @SuppressWarnings("unchecked")
    private Map<String, Object> toMap(Object v) {
        if (v instanceof Map<?,?> m) return (Map<String, Object>) m; return Map.of();
    }
}
