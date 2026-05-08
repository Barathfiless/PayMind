package com.paymind.decision.kafka;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.paymind.decision.service.DecisionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.Acknowledgment;
import org.springframework.kafka.support.KafkaHeaders;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
@Slf4j
@RequiredArgsConstructor
public class DecisionEventConsumer {

    private static final String TOPIC = "payment_initiated";
    private static final String GROUP  = "decision-engine-group";

    private final DecisionService decisionService;
    private final ObjectMapper objectMapper;

    /**
     * Consumes payment_initiated events from Kafka,
     * invokes the decision engine, and publishes decision_generated.
     */
    @KafkaListener(topics = TOPIC, groupId = GROUP)
    public void onPaymentInitiated(
            ConsumerRecord<String, String> record,
            @Header(KafkaHeaders.RECEIVED_PARTITION) int partition,
            @Header(KafkaHeaders.OFFSET) long offset) {

        log.info("Consumed payment_initiated | partition={} offset={} key={}",
                partition, offset, record.key());

        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> event = objectMapper.readValue(record.value(), Map.class);
            decisionService.processDecision(event, partition, offset);
            log.info("Decision processed for txn: {}", record.key());

        } catch (Exception e) {
            log.error("Failed to process payment_initiated event: {}", e.getMessage(), e);
            // In production: send to DLQ (Dead Letter Queue)
        }
    }
}
