package com.paymind.userbudget.controller;

import com.paymind.userbudget.model.User;
import com.paymind.userbudget.model.Budget;
import com.paymind.userbudget.repository.UserRepository;
import com.paymind.userbudget.repository.BudgetRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.*;

@RestController
@RequestMapping("/api/v1")
@Tag(name = "User & Budget Service", description = "User profiles and budget management")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class UserBudgetController {

    private final UserRepository userRepository;
    private final BudgetRepository budgetRepository;

    // ─── User Endpoints ───

    @GetMapping("/users/{id}")
    @Operation(summary = "Get user profile by ID")
    public ResponseEntity<User> getUser(@PathVariable String id) {
        return userRepository.findById(UUID.fromString(id))
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/users/email/{email}")
    @Operation(summary = "Get user by email")
    public ResponseEntity<User> getUserByEmail(@PathVariable String email) {
        return userRepository.findByEmail(email)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/users/{id}")
    @Operation(summary = "Update user profile")
    public ResponseEntity<User> updateUser(
            @PathVariable String id,
            @RequestBody Map<String, Object> updates) {
        return userRepository.findById(UUID.fromString(id))
                .map(user -> {
                    if (updates.containsKey("fullName"))
                        user.setFullName((String) updates.get("fullName"));
                    if (updates.containsKey("phone"))
                        user.setPhone((String) updates.get("phone"));
                    if (updates.containsKey("monthlyIncome"))
                        user.setMonthlyIncome(new BigDecimal(updates.get("monthlyIncome").toString()));
                    if (updates.containsKey("riskProfile"))
                        user.setRiskProfile(User.RiskProfile.valueOf((String) updates.get("riskProfile")));
                    return ResponseEntity.ok(userRepository.save(user));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // ─── Budget Endpoints ───

    @GetMapping("/users/{userId}/budgets")
    @Operation(summary = "Get all budgets for a user")
    public ResponseEntity<List<Budget>> getUserBudgets(@PathVariable String userId) {
        return ResponseEntity.ok(
                budgetRepository.findByUserIdAndIsActive(UUID.fromString(userId), true)
        );
    }

    @PostMapping("/users/{userId}/budgets")
    @Operation(summary = "Create a new budget")
    public ResponseEntity<Budget> createBudget(
            @PathVariable String userId,
            @RequestBody Budget budget) {
        budget.setUserId(UUID.fromString(userId));
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(budgetRepository.save(budget));
    }

    @PutMapping("/budgets/{budgetId}")
    @Operation(summary = "Update a budget")
    public ResponseEntity<Budget> updateBudget(
            @PathVariable String budgetId,
            @RequestBody Map<String, Object> updates) {
        return budgetRepository.findById(UUID.fromString(budgetId))
                .map(budget -> {
                    if (updates.containsKey("monthlyLimit"))
                        budget.setMonthlyLimit(new BigDecimal(updates.get("monthlyLimit").toString()));
                    if (updates.containsKey("alertThreshold"))
                        budget.setAlertThreshold(new BigDecimal(updates.get("alertThreshold").toString()));
                    return ResponseEntity.ok(budgetRepository.save(budget));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/users/{userId}/budget-utilization")
    @Operation(summary = "Get overall budget utilization percentage for a user")
    public ResponseEntity<Map<String, Object>> getBudgetUtilization(@PathVariable String userId) {
        List<Budget> budgets = budgetRepository.findByUserIdAndIsActive(
                UUID.fromString(userId), true);

        BigDecimal totalLimit = budgets.stream()
                .map(Budget::getMonthlyLimit).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalSpent = budgets.stream()
                .map(Budget::getSpentAmount).reduce(BigDecimal.ZERO, BigDecimal::add);

        double utilization = totalLimit.compareTo(BigDecimal.ZERO) > 0
                ? totalSpent.divide(totalLimit, 4, java.math.RoundingMode.HALF_UP).doubleValue()
                : 0.0;

        return ResponseEntity.ok(Map.of(
                "userId", userId,
                "totalLimit", totalLimit,
                "totalSpent", totalSpent,
                "utilization", utilization,
                "budgetCount", budgets.size()
        ));
    }

    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("User & Budget Service is running");
    }
}
