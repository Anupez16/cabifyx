package com.cabifyx.controller;

import com.cabifyx.dto.ApiResponseDto;
import com.cabifyx.dto.PaymentRequestDto;
import com.cabifyx.entity.Payment;
import com.cabifyx.entity.Ride;
import com.cabifyx.entity.User;
import com.cabifyx.service.AuthService;
import com.cabifyx.service.PaymentService;
import com.cabifyx.service.RideService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * Payment Controller
 * Handles payment processing, refunds, and payment history
 * 
 * Endpoints:
 * - POST /payment/initiate - Process payment for ride
 * - GET /payment/history - Get user's payment history
 * - GET /payment/{paymentId} - Get payment details
 * - POST /payment/refund/{rideId} - Process refund (admin)
 */
@RestController
@RequestMapping("/payment")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Payment", description = "Endpoints for payment processing and history")
public class PaymentController {

    private static final Logger logger = LoggerFactory.getLogger(PaymentController.class);

    @Autowired
    private PaymentService paymentService;

    @Autowired
    private RideService rideService;

    @Autowired
    private AuthService authService;

    /**
     * Initiate payment for a ride
     * 
     * POST /payment/initiate
     * Header: Authorization: Bearer {token}
     * 
     * Request Body:
     * {
     *   "rideId": "uuid",
     *   "description": "Payment for ride from Airport to Downtown"
     * }
     * 
     * Note: This endpoint is typically called automatically when ride completes.
     * Manual call is available for retrying failed payments.
     */
    @PostMapping("/initiate")
    @Operation(summary = "Process payment", description = "Process payment for a completed ride")
    public ResponseEntity<ApiResponseDto<Payment>> initiatePayment(
            @Valid @RequestBody PaymentRequestDto request) {
        
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();
        User user = authService.getCurrentUser(email);

        logger.info("Payment initiation request from user: {} for ride: {}", 
                user.getId(), request.getRideId());

        try {
            // Get ride details
            Ride ride = rideService.getRideById(request.getRideId());

            // Verify user owns this ride
            if (!ride.getUserId().equals(user.getId())) {
                return ResponseEntity
                        .status(HttpStatus.FORBIDDEN)
                        .body(ApiResponseDto.error("You don't have permission to pay for this ride"));
            }

            // Process payment
            Payment payment = paymentService.processPayment(ride);

            return ResponseEntity.ok(ApiResponseDto.success(
                    String.format("Payment successful! ₹%.2f deducted from wallet", payment.getAmount()), 
                    payment));

        } catch (Exception e) {
            logger.error("Payment processing failed: {}", e.getMessage());
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponseDto.error(e.getMessage()));
        }
    }

    /**
     * Get payment history for current user
     * 
     * GET /payment/history
     * Header: Authorization: Bearer {token}
     * 
     * Returns all payments made by the user
     */
    @GetMapping("/history")
    @Operation(summary = "Get payment history", description = "Get authenticated user's payment history")
    public ResponseEntity<ApiResponseDto<List<Payment>>> getPaymentHistory() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();
        User user = authService.getCurrentUser(email);

        logger.info("Fetching payment history for user: {}", user.getId());

        List<Payment> payments = paymentService.getPaymentHistory(user.getId());

        return ResponseEntity.ok(ApiResponseDto.success(
                String.format("Found %d payments", payments.size()), 
                payments));
    }

    /**
     * Get payment details by ID
     * 
     * GET /payment/{paymentId}
     * Header: Authorization: Bearer {token}
     */
    @GetMapping("/{paymentId}")
    @Operation(summary = "Get payment details", description = "Get details of a specific payment")
    public ResponseEntity<ApiResponseDto<Payment>> getPayment(
            @PathVariable UUID paymentId) {
        
        logger.info("Fetching payment details: {}", paymentId);

        Payment payment = paymentService.getPaymentById(paymentId);

        return ResponseEntity.ok(ApiResponseDto.success(
                "Payment details retrieved", 
                payment));
    }

    /**
     * Get payments for a specific ride
     * 
     * GET /payment/ride/{rideId}
     * Header: Authorization: Bearer {token}
     */
    @GetMapping("/ride/{rideId}")
    @Operation(summary = "Get payments for ride", description = "Get all payments associated with a ride")
    public ResponseEntity<ApiResponseDto<List<Payment>>> getPaymentsForRide(
            @PathVariable UUID rideId) {
        
        logger.info("Fetching payments for ride: {}", rideId);

        List<Payment> payments = paymentService.getPaymentsByRide(rideId);

        return ResponseEntity.ok(ApiResponseDto.success(
                String.format("Found %d payments for this ride", payments.size()), 
                payments));
    }

    /**
     * Process refund for cancelled ride (Admin only)
     * 
     * POST /payment/refund/{rideId}
     * Header: Authorization: Bearer {token}
     * Role: ADMIN
     */
    @PostMapping("/refund/{rideId}")
    @Operation(summary = "Process refund", description = "Process refund for cancelled ride (Admin only)")
    public ResponseEntity<ApiResponseDto<Payment>> processRefund(
            @PathVariable UUID rideId) {
        
        logger.info("Processing refund for ride: {}", rideId);

        try {
            Ride ride = rideService.getRideById(rideId);
            Payment refund = paymentService.processRefund(ride);

            return ResponseEntity.ok(ApiResponseDto.success(
                    String.format("Refund processed successfully! ₹%.2f added back to wallet", 
                            Math.abs(refund.getAmount())), 
                    refund));

        } catch (Exception e) {
            logger.error("Refund processing failed: {}", e.getMessage());
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponseDto.error(e.getMessage()));
        }
    }
}