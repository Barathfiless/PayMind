package com.paymind.transaction.repository;

import com.paymind.transaction.model.Transaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.ZonedDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, UUID> {

    Optional<Transaction> findByIdempotencyKey(String idempotencyKey);

    Page<Transaction> findByUserIdOrderByCreatedAtDesc(UUID userId, Pageable pageable);

    List<Transaction> findByUserIdAndStatusOrderByCreatedAtDesc(UUID userId, Transaction.TransactionStatus status);

    @Query("SELECT SUM(t.amount) FROM Transaction t WHERE t.userId = :userId AND t.status = 'EXECUTED' AND t.executedAt >= :since")
    BigDecimal sumExecutedAmountSince(UUID userId, ZonedDateTime since);

    @Query("SELECT COUNT(t) FROM Transaction t WHERE t.userId = :userId AND t.createdAt >= :since")
    long countRecentTransactions(UUID userId, ZonedDateTime since);

    @Query("SELECT AVG(t.amount) FROM Transaction t WHERE t.userId = :userId AND t.status = 'EXECUTED'")
    BigDecimal avgTransactionAmount(UUID userId);
}
