// ============================================
// File: ResourceNotFoundException.java
// ============================================
package com.cabifyx.exception;

/**
 * Exception thrown when a requested resource is not found
 * 
 * Examples:
 * - User not found by ID
 * - Ride not found by ID
 * - Driver not found
 * - Bench not found
 * 
 * Returns HTTP 404 (Not Found)
 */
public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String message) {
        super(message);
    }
}