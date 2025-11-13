package com.cabifyx.service;

import com.cabifyx.entity.Payment;
import com.cabifyx.entity.Ride;
import com.cabifyx.enums.NotificationType;
import com.cabifyx.enums.PaymentStatus;
import com.cabifyx.exception.InsufficientBalanceException;
import com.cabifyx.exception.ResourceNotFoundException;
import com.cabifyx.repository.PaymentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

/**
 * Payment service for handling ride payments and wallet transactions
 * 
 * Features:
 * - Process ride payments from user wallet
 * - Handle payment failures and rollbacks
 * - Payment history tracking
 * - Refund processing
 * - Revenue calculation
 * 
 * Payment Flow:
 * 1. Ride completed
 * 2. Create payment record (PENDING)
 * 3. Check user wallet balance
 * 4. Deduct fare from wallet
 * 5. Update payment status (SUCCESS/FAILED)
 * 6. Notify user
 */
@Service
public class PaymentService {

    private static final Logger logger = LoggerFactory.getLogger(PaymentService.class);

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private UserService userService;

    @Autowired
    private NotificationService notificationService;

    /**
     * Process payment for a completed ride
     * 
     * Steps:
     * 1. Create payment record
     * 2. Check wallet balance
     * 3. Deduct amount from user wallet
     * 4. Mark payment as successful
     * 5. Send notification
     */
    @Transactional
    public Payment processPayment(Ride ride) {
        logger.info("Processing payment for ride: {}", ride.getId());

        // Create payment record
        Payment payment = new Payment(
                ride.getId(),
                ride.getUserId(),
                ride.getFare(),
                String.format("Payment for ride from %s to %s", ride.getPickup(), ride.getDestination())
        );
        payment.setStatus(PaymentStatus.PENDING);
        payment = paymentRepository.save(payment);

        try {
            // Check if user has sufficient balance
            if (!userService.hasSufficientBalance(ride.getUserId(), ride.getFare())) {
                payment.markFailed();
                paymentRepository.save(payment);
                
                logger.error("Insufficient balance for ride: {}", ride.getId());
                
                notificationService.sendNotification(
                        ride.getUserId(),
                        String.format("Payment failed: Insufficient balance. Required: ₹%.2f", ride.getFare()),
                        NotificationType.PAYMENT
                );
                
                throw new InsufficientBalanceException("Insufficient wallet balance to complete payment");
            }

            // Deduct from wallet
            userService.deductFromWallet(ride.getUserId(), ride.getFare());

            // Mark payment as successful
            payment.markSuccess();
            payment = paymentRepository.save(payment);

            logger.info("Payment processed successfully for ride: {}, Amount: ₹{}", ride.getId(), ride.getFare());

            // Notify user
            notificationService.sendNotification(
                    ride.getUserId(),
                    String.format("Payment successful! ₹%.2f deducted from your wallet.", ride.getFare()),
                    NotificationType.PAYMENT
            );

            return payment;

        } catch (Exception e) {
            // Mark payment as failed
            payment.markFailed();
            paymentRepository.save(payment);

            logger.error("Payment processing failed for ride: {}", ride.getId(), e);
            throw e;
        }
    }

    /**
     * Process refund for cancelled ride
     */
    @Transactional
    public Payment processRefund(Ride ride) {
        logger.info("Processing refund for ride: {}", ride.getId());

        // Add amount back to wallet
        userService.addToWallet(ride.getUserId(), ride.getFare());

        // Create refund payment record (negative amount)
        Payment refund = new Payment(
                ride.getId(),
                ride.getUserId(),
                -ride.getFare(), // Negative for refund
                String.format("Refund for cancelled ride from %s to %s", ride.getPickup(), ride.getDestination())
        );
        refund.setStatus(PaymentStatus.SUCCESS);
        refund = paymentRepository.save(refund);

        logger.info("Refund processed successfully for ride: {}, Amount: ₹{}", ride.getId(), ride.getFare());

        // Notify user
        notificationService.sendNotification(
                ride.getUserId(),
                String.format("Refund processed! ₹%.2f added back to your wallet.", ride.getFare()),
                NotificationType.PAYMENT
        );

        return refund;
    }

    /**
     * Get payment by ID
     */
    public Payment getPaymentById(UUID paymentId) {
        return paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found with id: " + paymentId));
    }

    /**
     * Get payment history for user
     */
    public List<Payment> getPaymentHistory(UUID userId) {
        return paymentRepository.findByUserId(userId);
    }

    /**
     * Get payments for a ride
     */
    public List<Payment> getPaymentsByRide(UUID rideId) {
        return paymentRepository.findByRideId(rideId);
    }

    /**
     * Get all payments (admin)
     */
    public List<Payment> getAllPayments() {
        return paymentRepository.findAll();
    }

    /**
     * Get successful payments only
     */
    public List<Payment> getSuccessfulPayments() {
        return paymentRepository.findByStatus(PaymentStatus.SUCCESS);
    }

    /**
     * Calculate total revenue (sum of all successful payments)
     */
    public Double calculateTotalRevenue() {
        Double revenue = paymentRepository.calculateTotalSuccessfulPayments();
        return revenue != null ? revenue : 0.0;
    }

    /**
     * Get payment statistics
     */
    public Long getTotalPaymentsCount() {
        return paymentRepository.count();
    }

    /**
     * Get successful payments count
     */
    public Long getSuccessfulPaymentsCount() {
        return (long) paymentRepository.findByStatus(PaymentStatus.SUCCESS).size();
    }

    /**
     * Get failed payments count
     */
    public Long getFailedPaymentsCount() {
        return (long) paymentRepository.findByStatus(PaymentStatus.FAILED).size();
    }
}