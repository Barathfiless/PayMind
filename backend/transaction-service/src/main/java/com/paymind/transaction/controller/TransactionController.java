package com.paymind.transaction.controller;

import com.paymind.transaction.model.Transaction;
import com.paymind.transaction.repository.TransactionRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.ZonedDateTime;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/transactions")
@Tag(name = "Transaction Service", description = "Transaction ledger management")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class TransactionController {

    private final TransactionRepository transactionRepository;

    @GetMapping("/user/{userId}")
    @Operation(summary = "Get paginated transactions for a user")
    public ResponseEntity<Page<Transaction>> getUserTransactions(
            @PathVariable String userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(
                transactionRepository.findByUserIdOrderByCreatedAtDesc(
                        UUID.fromString(userId), PageRequest.of(page, size))
        );
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a transaction by ID")
    public ResponseEntity<Transaction> getTransaction(@PathVariable String id) {
        return transactionRepository.findById(UUID.fromString(id))
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Update transaction status (called by execution service)")
    public ResponseEntity<Transaction> updateStatus(
            @PathVariable String id,
            @RequestBody Map<String, String> body) {
        return transactionRepository.findById(UUID.fromString(id))
                .map(txn -> {
                    txn.setStatus(Transaction.TransactionStatus.valueOf(body.get("status")));
                    if ("EXECUTED".equals(body.get("status"))) {
                        txn.setExecutedAt(ZonedDateTime.now());
                    }
                    return ResponseEntity.ok(transactionRepository.save(txn));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/user/{userId}/summary")
    @Operation(summary = "Get financial summary for a user")
    public ResponseEntity<Map<String, Object>> getUserSummary(@PathVariable String userId) {
        UUID uid = UUID.fromString(userId);
        ZonedDateTime monthStart = ZonedDateTime.now().withDayOfMonth(1).withHour(0);

        BigDecimal monthlySpend = transactionRepository.sumExecutedAmountSince(uid, monthStart);
        BigDecimal avgAmount = transactionRepository.avgTransactionAmount(uid);
        long recentCount = transactionRepository.countRecentTransactions(uid,
                ZonedDateTime.now().minusHours(24));

        return ResponseEntity.ok(Map.of(
                "userId", userId,
                "monthlySpend", monthlySpend != null ? monthlySpend : BigDecimal.ZERO,
                "avgTransactionAmount", avgAmount != null ? avgAmount : BigDecimal.ZERO,
                "recentTransactionCount24h", recentCount
        ));
    }

    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("Transaction Service is running");
    }
}
