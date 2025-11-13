package com.cabifyx.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.UUID;

/**
 * Data Transfer Object for payment requests
 * 
 * Used in: POST /payment/initiate
 * 
 * Payment Flow:
 * 1. User completes ride
 * 2. System calculates fare
 * 3. Frontend sends payment request with rideId
 * 4. Backend deducts amount from user wallet
 * 5. Payment record created
 * 6. Driver becomes available again
 * 
 * Example JSON:
 * {
 *   "rideId": "123e4567-e89b-12d3-a456-426614174000",
 *   "description": "Payment for ride from Airport to Downtown"
 * }
 * 
 * Note: Amount is calculated automatically based on ride details
 * User wallet must have sufficient balance
 */
@Data
public class PaymentRequestDto {
    
    @NotNull(message = "Ride ID is required")
    private UUID rideId;
    
    private String description;
}