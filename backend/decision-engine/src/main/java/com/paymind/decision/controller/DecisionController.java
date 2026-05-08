package com.paymind.decision.controller;

import com.paymind.decision.model.DecisionLog;
import com.paymind.decision.repository.DecisionLogRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/decisions")
@Tag(name = "Decision Engine", description = "Access decision logs and AI outcomes")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class DecisionController {

    private final DecisionLogRepository decisionLogRepository;

    @GetMapping("/transaction/{transactionId}")
    @Operation(summary = "Get decision log for a transaction")
    public ResponseEntity<DecisionLog> getDecisionByTransaction(
            @PathVariable String transactionId) {
        return decisionLogRepository.findByTransactionId(UUID.fromString(transactionId))
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "Get all decision logs for a user")
    public ResponseEntity<List<DecisionLog>> getUserDecisions(
            @PathVariable String userId) {
        return ResponseEntity.ok(
                decisionLogRepository.findByUserIdOrderByCreatedAtDesc(UUID.fromString(userId))
        );
    }

    @GetMapping("/stats")
    @Operation(summary = "Get decision statistics for the dashboard")
    public ResponseEntity<Map<String, Object>> getDecisionStats() {
        long approvals = decisionLogRepository.countByDecisionType(DecisionLog.DecisionType.APPROVE);
        long rejections = decisionLogRepository.countByDecisionType(DecisionLog.DecisionType.REJECT);
        long delays = decisionLogRepository.countByDecisionType(DecisionLog.DecisionType.DELAY);
        long splits = decisionLogRepository.countByDecisionType(DecisionLog.DecisionType.SPLIT);
        long reroutes = decisionLogRepository.countByDecisionType(DecisionLog.DecisionType.REROUTE);
        long total = approvals + rejections + delays + splits + reroutes;

        return ResponseEntity.ok(Map.of(
                "total", total,
                "approvals", approvals,
                "rejections", rejections,
                "delays", delays,
                "splits", splits,
                "reroutes", reroutes,
                "approval_rate", total > 0 ? (double) approvals / total : 0.0
        ));
    }

    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("Decision Engine is running");
    }
}
