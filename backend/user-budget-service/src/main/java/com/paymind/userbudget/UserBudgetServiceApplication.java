package com.paymind.userbudget;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class UserBudgetServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(UserBudgetServiceApplication.class, args);
    }
}
