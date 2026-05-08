package com.paymind.orchestrator.service;

import com.paymind.orchestrator.kafka.PaymentEventProducer;
import com.paymind.orchestrator.model.PaymentRequest;
import com.paymind.orchestrator.model.PaymentResponse;
import com.paymind.orchestrator.model.Transaction;
import com.paymind.orchestrator.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.time.ZonedDateTime;
import java.util.*;

@Service
@Slf4j
@RequiredArgsConstructor
public class PaymentOrchestratorService {

    private final TransactionRepository transactionRepository;
    private final PaymentEventProducer eventProducer;
    private final RestTemplate restTemplate;

    @Value("${ai-engine.url:http://ai-engine:8000}")
    private String aiEngineUrl;

    /**
     * Main orchestration flow:
     * 1. Validate idempotency
     * 2. Persist transaction as PENDING
     * 3. Call AI Engine synchronously for decision
     * 4. Publish Kafka event
     * 5. Update transaction status
     * 6. Return decision to caller
     */
    @Transactional
    public PaymentResponse processPayment(PaymentRequest request) {
        long startTime = System.currentTimeMillis();

        // ── Idempotency check ──
        String idempotencyKey = request.getIdempotencyKey() != null
                ? request.getIdempotencyKey()
                : "txn-" + UUID.randomUUID();

        Optional<Transaction> existing = transactionRepository.findByIdempotencyKey(idempotencyKey);
        if (existing.isPresent()) {
            log.warn("Duplicate payment detected for idempotency key: {}", idempotencyKey);
            return PaymentResponse.builder()
                    .transactionId(existing.get().getId())
                    .status("DUPLICATE")
                    .message("Duplicate transaction detected. Original transaction returned.")
                    .decision(existing.get().getStatus().name())
                    .build();
        }

        // ── Persist as PENDING ──
        Transaction transaction = Transaction.builder()
                .userId(UUID.fromString(request.getUserId()))
                .idempotencyKey(idempotencyKey)
                .amount(request.getAmount())
                .currency(request.getCurrency())
                .recipient(request.getRecipient())
                .category(request.getCategory())
                .paymentMethod(request.getPaymentMethod())
                .description(request.getDescription())
                .location(request.getLocation())
                .ipAddress(request.getIpAddress())
                .deviceFingerprint(request.getDeviceFingerprint())
                .status(Transaction.TransactionStatus.PENDING)
                .build();

        transaction = transactionRepository.save(transaction);
        UUID transactionId = transaction.getId();
        log.info("Transaction {} created with PENDING status", transactionId);

        // ── Call AI Engine ──
        Map<String, Object> aiDecision = callAiEngine(transactionId, request);
        String decision = (String) aiDecision.getOrDefault("decision", "APPROVE");

        // ── Map decision to status ──
        Transaction.TransactionStatus newStatus = mapDecisionToStatus(decision);
        transaction.setStatus(newStatus);
        if (newStatus == Transaction.TransactionStatus.EXECUTED ||
            newStatus == Transaction.TransactionStatus.APPROVED) {
            transaction.setExecutedAt(ZonedDateTime.now());
        }
        transactionRepository.save(transaction);

        // ── Publish Kafka event ──
        eventProducer.publishPaymentInitiated(transactionId, request);

        long elapsed = System.currentTimeMillis() - startTime;
        log.info("Payment {} processed: Decision={} | Time={}ms", transactionId, decision, elapsed);

        return PaymentResponse.builder()
                .transactionId(transactionId)
                .decision(decision)
                .confidenceScore(toDouble(aiDecision.get("confidence_score")))
                .riskScore(toDouble(aiDecision.get("risk_score")))
                .fraudProbability(toDouble(aiDecision.get("fraud_probability")))
                .behavioralScore(toDouble(aiDecision.get("behavioral_score")))
                .reasonCodes(toStringList(aiDecision.get("reason_codes")))
                .explanation(toMap(aiDecision.get("explanation")))
                .recommendedAction((String) aiDecision.get("recommended_action"))
                .processingTimeMs((double) elapsed)
                .status(newStatus.name())
                .message("Payment processed by PayMind AI Engine")
                .build();
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> callAiEngine(UUID transactionId, PaymentRequest request) {
        try {
            Map<String, Object> payload = new HashMap<>();
            payload.put("transaction_id", transactionId.toString());
            payload.put("user_id", request.getUserId());
            payload.put("amount", request.getAmount());
            payload.put("currency", request.getCurrency());
            payload.put("recipient", request.getRecipient());
            payload.put("category", request.getCategory());
            payload.put("payment_method", request.getPaymentMethod() != null
                    ? request.getPaymentMethod().name() : "CREDIT_CARD");
            payload.put("location", request.getLocation());
            payload.put("account_balance", request.getAccountBalance());
            payload.put("monthly_income", request.getMonthlyIncome());
            payload.put("avg_transaction_amount", request.getAvgTransactionAmount());
            payload.put("budget_utilization", request.getBudgetUtilization());
            payload.put("transaction_hour", request.getTransactionHour());
            payload.put("is_new_recipient", request.getIsNewRecipient());
            payload.put("recent_transaction_count", request.getRecentTransactionCount());

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(payload, headers);

            ResponseEntity<Map> response = restTemplate.postForEntity(
                    aiEngineUrl + "/api/v1/analyze", entity, Map.class);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                return response.getBody();
            }

        } catch (Exception e) {
            log.error("AI Engine call failed: {}. Using fallback APPROVE decision.", e.getMessage());
        }

        // Fallback rule: approve if no AI response
        Map<String, Object> fallback = new HashMap<>();
        fallback.put("decision", "APPROVE");
        fallback.put("confidence_score", 0.5);
        fallback.put("risk_score", 0.3);
        fallback.put("fraud_probability", 0.1);
        fallback.put("behavioral_score", 0.2);
        fallback.put("reason_codes", List.of("FALLBACK_APPROVAL"));
        fallback.put("recommended_action", "Approved via fallback rule (AI Engine unavailable)");
        return fallback;
    }

    private Transaction.TransactionStatus mapDecisionToStatus(String decision) {
        return switch (decision.toUpperCase()) {
            case "APPROVE"  -> Transaction.TransactionStatus.APPROVED;
            case "REJECT"   -> Transaction.TransactionStatus.REJECTED;
            case "DELAY"    -> Transaction.TransactionStatus.DELAYED;
            case "SPLIT"    -> Transaction.TransactionStatus.SPLIT;
            case "REROUTE"  -> Transaction.TransactionStatus.REROUTED;
            default         -> Transaction.TransactionStatus.PENDING;
        };
    }

    private Double toDouble(Object val) {
        if (val instanceof Number n) return n.doubleValue();
        return null;
    }

    @SuppressWarnings("unchecked")
    private List<String> toStringList(Object val) {
        if (val instanceof List<?> l) return (List<String>) l;
        return List.of();
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> toMap(Object val) {
        if (val instanceof Map<?,?> m) return (Map<String, Object>) m;
        return Map.of();
    }
}
