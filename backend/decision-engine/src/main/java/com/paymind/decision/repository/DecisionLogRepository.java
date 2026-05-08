package com.paymind.decision.repository;

import com.paymind.decision.model.DecisionLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface DecisionLogRepository extends JpaRepository<DecisionLog, UUID> {

    Optional<DecisionLog> findByTransactionId(UUID transactionId);

    List<DecisionLog> findByUserIdOrderByCreatedAtDesc(UUID userId);

    @Query("SELECT d FROM DecisionLog d WHERE d.userId = :userId ORDER BY d.createdAt DESC LIMIT :limit")
    List<DecisionLog> findRecentByUserId(UUID userId, int limit);

    @Query("SELECT COUNT(d) FROM DecisionLog d WHERE d.decisionType = :type")
    long countByDecisionType(DecisionLog.DecisionType type);

    @Query("SELECT AVG(d.riskScore) FROM DecisionLog d WHERE d.userId = :userId")
    Double avgRiskScoreByUser(UUID userId);
}
