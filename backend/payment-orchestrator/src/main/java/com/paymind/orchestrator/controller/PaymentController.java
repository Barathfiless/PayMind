package com.paymind.orchestrator.controller;

import com.paymind.orchestrator.model.PaymentRequest;
import com.paymind.orchestrator.model.PaymentResponse;
import com.paymind.orchestrator.model.Transaction;
import com.paymind.orchestrator.repository.TransactionRepository;
import com.paymind.orchestrator.service.PaymentOrchestratorService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/payments")
@Tag(name = "Payment Orchestrator", description = "Entry point for all payment requests")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*")
public class PaymentController {

    private final PaymentOrchestratorService orchestratorService;
    private final TransactionRepository transactionRepository;

    @PostMapping("/initiate")
    @Operation(summary = "Initiate a payment and get AI decision")
    public ResponseEntity<PaymentResponse> initiatePayment(
            @Valid @RequestBody PaymentRequest request) {
        log.info("Payment initiation request from user: {}", request.getUserId());
        PaymentResponse response = orchestratorService.processPayment(request);
        HttpStatus status = "REJECTED".equals(response.getDecision())
                ? HttpStatus.OK : HttpStatus.CREATED;
        return ResponseEntity.status(status).body(response);
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "Get all transactions for a user")
    public ResponseEntity<List<Transaction>> getUserTransactions(
            @PathVariable String userId) {
        List<Transaction> transactions = transactionRepository
                .findByUserIdOrderByCreatedAtDesc(UUID.fromString(userId));
        return ResponseEntity.ok(transactions);
    }

    @GetMapping("/{transactionId}")
    @Operation(summary = "Get a specific transaction by ID")
    public ResponseEntity<Transaction> getTransaction(
            @PathVariable String transactionId) {
        return transactionRepository.findById(UUID.fromString(transactionId))
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/health")
    @Operation(summary = "Service health check")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("Payment Orchestrator is running");
    }
}
