// ============================================
// File: InsufficientBalanceException.java
// ============================================
package com.cabifyx.exception;

/**
 * Exception thrown when user has insufficient wallet balance
 * 
 * Examples:
 * - User tries to book ride but wallet balance < fare
 * - Payment fails due to insufficient funds
 * 
 * Returns HTTP 400 (Bad Request)
 */
public class InsufficientBalanceException extends RuntimeException {
    public InsufficientBalanceException(String message) {
        super(message);
    }
}