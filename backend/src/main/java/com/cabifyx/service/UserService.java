package com.cabifyx.service;

import com.cabifyx.entity.User;
import com.cabifyx.exception.InsufficientBalanceException;
import com.cabifyx.exception.ResourceNotFoundException;
import com.cabifyx.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

/**
 * User service for managing user operations
 * 
 * Features:
 * - Get user by ID or email
 * - Wallet management (deduct/add balance)
 * - Check wallet balance
 * - User profile operations
 */
@Service
public class UserService {

    private static final Logger logger = LoggerFactory.getLogger(UserService.class);

    @Autowired
    private UserRepository userRepository;

    /**
     * Get user by ID
     * @throws ResourceNotFoundException if user not found
     */
    public User getUserById(UUID userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
    }

    /**
     * Get user by email
     * @throws ResourceNotFoundException if user not found
     */
    public User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
    }

    /**
     * Deduct amount from user wallet
     * Used for ride payments
     * 
     * @throws InsufficientBalanceException if wallet balance is insufficient
     */
    @Transactional
    public void deductFromWallet(UUID userId, Double amount) {
        logger.info("Deducting ₹{} from user wallet: {}", amount, userId);
        
        User user = getUserById(userId);
        
        if (user.getWalletBalance() < amount) {
            throw new InsufficientBalanceException(
                    String.format("Insufficient balance. Available: ₹%.2f, Required: ₹%.2f", 
                            user.getWalletBalance(), amount));
        }
        
        user.deductFromWallet(amount);
        userRepository.save(user);
        
        logger.info("Wallet deduction successful. New balance: ₹{}", user.getWalletBalance());
    }

    /**
     * Add amount to user wallet
     * Used for refunds, credits, promotions
     */
    @Transactional
    public void addToWallet(UUID userId, Double amount) {
        logger.info("Adding ₹{} to user wallet: {}", amount, userId);
        
        User user = getUserById(userId);
        user.addToWallet(amount);
        userRepository.save(user);
        
        logger.info("Wallet addition successful. New balance: ₹{}", user.getWalletBalance());
    }

    /**
     * Get user wallet balance
     */
    public Double getWalletBalance(UUID userId) {
        User user = getUserById(userId);
        return user.getWalletBalance();
    }

    /**
     * Check if user has sufficient balance
     */
    public boolean hasSufficientBalance(UUID userId, Double amount) {
        User user = getUserById(userId);
        return user.hasSufficientBalance(amount);
    }

    /**
     * Update user profile
     */
    @Transactional
    public User updateUser(UUID userId, String name) {
        logger.info("Updating user profile: {}", userId);
        
        User user = getUserById(userId);
        if (name != null && !name.isBlank()) {
            user.setName(name);
        }
        
        user = userRepository.save(user);
        logger.info("User profile updated successfully");
        
        return user;
    }
}