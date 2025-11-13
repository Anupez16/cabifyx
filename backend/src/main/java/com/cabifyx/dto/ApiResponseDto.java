package com.cabifyx.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

/**
 * Generic Data Transfer Object for wrapping API responses
 * 
 * Provides consistent response structure across all endpoints
 * 
 * Success Response Example:
 * {
 *   "success": true,
 *   "message": "Ride booked successfully",
 *   "data": {
 *     "id": "123e4567-e89b-12d3-a456-426614174000",
 *     "pickup": "Airport",
 *     "destination": "Downtown",
 *     "fare": 250.00
 *   },
 *   "timestamp": "2025-01-15T10:30:45.123Z"
 * }
 * 
 * Error Response Example:
 * {
 *   "success": false,
 *   "message": "Insufficient wallet balance",
 *   "data": null,
 *   "timestamp": "2025-01-15T10:30:45.123Z"
 * }
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ApiResponseDto<T> {
    
    private boolean success;
    private String message;
    private T data;
    private Instant timestamp;
    
    /**
     * Create success response with data
     */
    public static <T> ApiResponseDto<T> success(String message, T data) {
        return new ApiResponseDto<>(true, message, data, Instant.now());
    }
    
    /**
     * Create success response without data
     */
    public static <T> ApiResponseDto<T> success(String message) {
        return new ApiResponseDto<>(true, message, null, Instant.now());
    }
    
    /**
     * Create error response
     */
    public static <T> ApiResponseDto<T> error(String message) {
        return new ApiResponseDto<>(false, message, null, Instant.now());
    }
}