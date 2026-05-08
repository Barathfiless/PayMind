package com.paymind.orchestrator.kafka;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.paymind.orchestrator.model.PaymentRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.support.SendResult;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;

@Component
@Slf4j
@RequiredArgsConstructor
public class PaymentEventProducer {

    private static final String TOPIC_PAYMENT_INITIATED = "payment_initiated";
    private static final String TOPIC_PAYMENT_EXECUTED  = "payment_executed";

    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;

    /**
     * Publish payment_initiated event to Kafka.
     * This triggers the AI Decision Engine consumer.
     */
    public CompletableFuture<SendResult<String, String>> publishPaymentInitiated(
            UUID transactionId, PaymentRequest request) {

        try {
            Map<String, Object> event = new HashMap<>();
            event.put("eventType", "PAYMENT_INITIATED");
            event.put("transactionId", transactionId.toString());
            event.put("userId", request.getUserId());
            event.put("amount", request.getAmount());
            event.put("currency", request.getCurrency());
            event.put("recipient", request.getRecipient());
            event.put("category", request.getCategory());
            event.put("paymentMethod", request.getPaymentMethod());
            event.put("location", request.getLocation());
            event.put("accountBalance", request.getAccountBalance());
            event.put("monthlyIncome", request.getMonthlyIncome());
            event.put("avgTransactionAmount", request.getAvgTransactionAmount());
            event.put("budgetUtilization", request.getBudgetUtilization());
            event.put("transactionHour", request.getTransactionHour());
            event.put("isNewRecipient", request.getIsNewRecipient());
            event.put("recentTransactionCount", request.getRecentTransactionCount());
            event.put("timestamp", System.currentTimeMillis());

            String payload = objectMapper.writeValueAsString(event);
            log.info("Publishing payment_initiated for txn: {}", transactionId);

            return kafkaTemplate.send(TOPIC_PAYMENT_INITIATED, transactionId.toString(), payload);

        } catch (Exception e) {
            log.error("Failed to publish payment_initiated event: {}", e.getMessage());
            CompletableFuture<SendResult<String, String>> failed = new CompletableFuture<>();
            failed.completeExceptionally(e);
            return failed;
        }
    }

    /**
     * Publish payment_executed event after final execution.
     */
    public void publishPaymentExecuted(UUID transactionId, String status) {
        try {
            Map<String, Object> event = new HashMap<>();
            event.put("eventType", "PAYMENT_EXECUTED");
            event.put("transactionId", transactionId.toString());
            event.put("status", status);
            event.put("timestamp", System.currentTimeMillis());

            String payload = objectMapper.writeValueAsString(event);
            kafkaTemplate.send(TOPIC_PAYMENT_EXECUTED, transactionId.toString(), payload);
            log.info("Published payment_executed for txn: {} | Status: {}", transactionId, status);

        } catch (Exception e) {
            log.error("Failed to publish payment_executed event: {}", e.getMessage());
        }
    }
}
