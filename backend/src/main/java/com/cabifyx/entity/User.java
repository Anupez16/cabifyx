package com.cabifyx.entity;

import com.cabifyx.enums.UserRole;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.util.UUID;

/**
 * User entity representing platform users (customers, drivers, admins)
 * 
 * Attributes:
 * - id: Unique identifier (UUID)
 * - name: User's full name
 * - email: Unique email address (used for login)
 * - password: Encrypted password (BCrypt)
 * - role: USER, DRIVER, or ADMIN
 * - walletBalance: Virtual wallet for payments
 * - createdAt: Registration timestamp
 * - updatedAt: Last modification timestamp
 */
@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private UserRole role = UserRole.USER;

    @Column(nullable = false)
    private Double walletBalance = 0.0;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    private Instant updatedAt;

    /**
     * Deduct amount from wallet
     * @throws IllegalArgumentException if insufficient balance
     */
    public void deductFromWallet(Double amount) {
        if (this.walletBalance >= amount) {
            this.walletBalance -= amount;
        } else {
            throw new IllegalArgumentException("Insufficient wallet balance");
        }
    }

    /**
     * Add amount to wallet (refunds, credits, etc.)
     */
    public void addToWallet(Double amount) {
        this.walletBalance += amount;
    }

    /**
     * Check if user has sufficient balance
     */
    public boolean hasSufficientBalance(Double amount) {
        return this.walletBalance >= amount;
    }
}