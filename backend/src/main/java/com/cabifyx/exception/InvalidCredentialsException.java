// ============================================
// File: InvalidCredentialsException.java
// ============================================
package com.cabifyx.exception;

/**
 * Exception thrown for authentication failures
 * 
 * Examples:
 * - Wrong email or password during login
 * - Invalid JWT token
 * - Expired token
 * 
 * Returns HTTP 401 (Unauthorized)
 */
public class InvalidCredentialsException extends RuntimeException {
    public InvalidCredentialsException(String message) {
        super(message);
    }
}