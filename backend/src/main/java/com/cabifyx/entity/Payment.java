package com.cabifyx.entity;

import com.cabifyx.enums.PaymentStatus;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.util.UUID;

/**
 * Payment entity representing payment transactions
 * 
 * Tracks all payment transactions including:
 * - Ride payments (from user wallet)
 * - Refunds (if ride cancelled)
 * - Fare splits (for shared rides)
 * 
 * Attributes:
 * - id: Unique payment identifier
 * - rideId: Associated ride
 * - userId: User who made/received payment
 * - amount: Payment amount
 * - status: SUCCESS, FAILED, or PENDING
 * - description: Optional payment description
 * - paymentTime: When payment was processed
 */
@Entity
@Table(name = "payments")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private UUID rideId;

    @Column(nullable = false)
    private UUID userId;

    @Column(nullable = false)
    private Double amount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PaymentStatus status = PaymentStatus.PENDING;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private Instant paymentTime;

    @Column(length = 500)
    private String description;

    /**
     * Constructor for creating new payment
     */
    public Payment(UUID rideId, UUID userId, Double amount, String description) {
        this.rideId = rideId;
        this.userId = userId;
        this.amount = amount;
        this.description = description;
    }

    /**
     * Mark payment as successful
     */
    public void markSuccess() {
        this.status = PaymentStatus.SUCCESS;
    }

    /**
     * Mark payment as failed
     */
    public void markFailed() {
        this.status = PaymentStatus.FAILED;
    }

    /**
     * Check if payment is successful
     */
    public boolean isSuccessful() {
        return this.status == PaymentStatus.SUCCESS;
    }

    /**
     * Check if payment is pending
     */
    public boolean isPending() {
        return this.status == PaymentStatus.PENDING;
    }
}