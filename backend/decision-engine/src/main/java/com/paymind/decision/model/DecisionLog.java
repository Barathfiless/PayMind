package com.paymind.decision.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.GenericGenerator;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.ZonedDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Entity
@Table(name = "decision_logs")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DecisionLog {

    @Id
    @GeneratedValue(generator = "UUID")
    @GenericGenerator(name = "UUID", strategy = "org.hibernate.id.UUIDGenerator")
    @Column(updatable = false, nullable = false)
    private UUID id;

    @Column(name = "transaction_id", nullable = false)
    private UUID transactionId;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @Column(name = "decision_type", nullable = false, length = 50)
    @Enumerated(EnumType.STRING)
    private DecisionType decisionType;

    @Column(name = "confidence_score", nullable = false)
    private Double confidenceScore;

    @Column(name = "risk_score", nullable = false)
    private Double riskScore;

    @Column(name = "behavioral_score")
    private Double behavioralScore;

    @Column(name = "fraud_probability")
    private Double fraudProbability;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "reason_codes", columnDefinition = "jsonb")
    private List<String> reasonCodes;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "explanation", columnDefinition = "jsonb")
    private Map<String, Object> explanation;

    @Column(name = "model_version", length = 50)
    @Builder.Default
    private String modelVersion = "v1.0";

    @Column(name = "processing_time_ms")
    private Integer processingTimeMs;

    @Column(name = "kafka_topic")
    private String kafkaTopic;

    @Column(name = "kafka_offset")
    private Long kafkaOffset;

    @Column(name = "created_at", updatable = false)
    @Builder.Default
    private ZonedDateTime createdAt = ZonedDateTime.now();

    public enum DecisionType {
        APPROVE, DELAY, SPLIT, REROUTE, REJECT
    }
}
