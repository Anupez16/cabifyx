package com.cabifyx.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

/**
 * Data Transfer Object for user login requests
 * 
 * Used in: POST /auth/login
 * 
 * Example JSON:
 * {
 *   "email": "user@example.com",
 *   "password": "password123"
 * }
 */
@Data
public class LoginRequestDto {
    
    @NotBlank(message = "Email is required")
    @Email(message = "Email should be valid")
    private String email;
    
    @NotBlank(message = "Password is required")
    private String password;
}