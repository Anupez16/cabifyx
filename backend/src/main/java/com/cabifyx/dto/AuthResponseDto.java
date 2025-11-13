package com.cabifyx.dto;

import com.cabifyx.enums.UserRole;
import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.UUID;

/**
 * Data Transfer Object for authentication responses
 * 
 * Returned after successful login or registration
 * Contains JWT token and user details
 * 
 * Used in: 
 * - POST /auth/login
 * - POST /auth/register
 * 
 * Example JSON Response:
 * {
 *   "token": "eyJhbGciOiJIUzUxMiJ9...",
 *   "userId": "123e4567-e89b-12d3-a456-426614174000",
 *   "name": "John Doe",
 *   "email": "john@example.com",
 *   "role": "USER",
 *   "walletBalance": 1000.00
 * }
 * 
 * Frontend should:
 * 1. Store token in localStorage/sessionStorage
 * 2. Include token in Authorization header: "Bearer {token}"
 * 3. Display user details in UI
 */
@Data
@AllArgsConstructor
public class AuthResponseDto {
    
    private String token;
    private UUID userId;
    private String name;
    private String email;
    private UserRole role;
    private Double walletBalance;
}