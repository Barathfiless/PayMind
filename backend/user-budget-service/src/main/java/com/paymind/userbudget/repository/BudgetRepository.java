package com.paymind.userbudget.repository;

import com.paymind.userbudget.model.Budget;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface BudgetRepository extends JpaRepository<Budget, UUID> {
    List<Budget> findByUserIdAndIsActive(UUID userId, boolean isActive);

    @Query("SELECT SUM(b.spentAmount) FROM Budget b WHERE b.userId = :userId AND b.isActive = true")
    java.math.BigDecimal totalSpentByUser(UUID userId);
}
