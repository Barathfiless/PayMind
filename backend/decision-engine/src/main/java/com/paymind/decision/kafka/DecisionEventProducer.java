package com.paymind.decision.kafka;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;

@Component
@Slf4j
@RequiredArgsConstructor
public class DecisionEventProducer {

    private static final String TOPIC_DECISION_GENERATED = "decision_generated";

    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;

    /**
     * Publish decision_generated event so the Payment Execution Service
     * can act on the AI decision.
     */
    public void publishDecisionGenerated(String transactionId, Map<String, Object> decisionData) {
        try {
            Map<String, Object> event = new HashMap<>(decisionData);
            event.put("eventType", "DECISION_GENERATED");
            event.put("transactionId", transactionId);
            event.put("timestamp", System.currentTimeMillis());

            String payload = objectMapper.writeValueAsString(event);
            kafkaTemplate.send(TOPIC_DECISION_GENERATED, transactionId, payload);
            log.info("Published decision_generated for txn: {} | Decision: {}",
                    transactionId, decisionData.get("decision"));

        } catch (Exception e) {
            log.error("Failed to publish decision_generated: {}", e.getMessage());
        }
    }
}
