package com.cabifyx.controller;

import com.cabifyx.dto.ApiResponseDto;
import com.cabifyx.dto.AuthResponseDto;
import com.cabifyx.dto.LoginRequestDto;
import com.cabifyx.dto.RegisterRequestDto;
import com.cabifyx.entity.User;
import com.cabifyx.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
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

/**
 * Authentication Controller
 * Handles user registration, login, and profile retrieval
 * 
 * Endpoints:
 * - POST /auth/register - Register new user/driver
 * - POST /auth/login - Login and get JWT token
 * - GET /auth/me - Get current user profile (requires authentication)
 */
@RestController
@RequestMapping("/auth")
@Tag(name = "Authentication", description = "User registration and login endpoints")
public class AuthController {

    private static final Logger logger = LoggerFactory.getLogger(AuthController.class);

    @Autowired
    private AuthService authService;

    /**
     * Register new user or driver
     * 
     * POST /auth/register
     * 
     * Request Body:
     * {
     *   "name": "John Doe",
     *   "email": "john@example.com",
     *   "password": "password123",
     *   "role": "USER"
     * }
     * 
     * For Driver registration, include:
     * {
     *   "role": "DRIVER",
     *   "vehicleType": "CAR",
     *   "vehicleNumber": "DL-01-AB-1234",
     *   "currentLocation": "Downtown"
     * }
     */
    @PostMapping("/register")
    @Operation(summary = "Register new user", description = "Register a new user or driver account")
    public ResponseEntity<ApiResponseDto<AuthResponseDto>> register(
            @Valid @RequestBody RegisterRequestDto request) {
        
        logger.info("Registration request received for email: {}", request.getEmail());

        try {
            AuthResponseDto response = authService.register(request);
            
            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(ApiResponseDto.success("User registered successfully", response));
                    
        } catch (IllegalArgumentException e) {
            logger.error("Registration failed: {}", e.getMessage());
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponseDto.error(e.getMessage()));
        }
    }

    /**
     * User login
     * 
     * POST /auth/login
     * 
     * Request Body:
     * {
     *   "email": "john@example.com",
     *   "password": "password123"
     * }
     * 
     * Response:
     * {
     *   "success": true,
     *   "message": "Login successful",
     *   "data": {
     *     "token": "eyJhbGciOiJIUzUxMiJ9...",
     *     "userId": "uuid",
     *     "name": "John Doe",
     *     "email": "john@example.com",
     *     "role": "USER",
     *     "walletBalance": 1000.00
     *   }
     * }
     */
    @PostMapping("/login")
    @Operation(summary = "User login", description = "Login with email and password to get JWT token")
    public ResponseEntity<ApiResponseDto<AuthResponseDto>> login(
            @Valid @RequestBody LoginRequestDto request) {
        
        logger.info("Login request received for email: {}", request.getEmail());

        AuthResponseDto response = authService.login(request);
        
        return ResponseEntity.ok(ApiResponseDto.success("Login successful", response));
    }

    /**
     * Get current authenticated user profile
     * 
     * GET /auth/me
     * Header: Authorization: Bearer {token}
     * 
     * Response:
     * {
     *   "success": true,
     *   "message": "User profile retrieved",
     *   "data": {
     *     "id": "uuid",
     *     "name": "John Doe",
     *     "email": "john@example.com",
     *     "role": "USER",
     *     "walletBalance": 1000.00
     *   }
     * }
     */
    @GetMapping("/me")
    @Operation(summary = "Get current user", description = "Get authenticated user profile")
    public ResponseEntity<ApiResponseDto<User>> getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();

        logger.info("Fetching profile for user: {}", email);

        User user = authService.getCurrentUser(email);
        
        return ResponseEntity.ok(ApiResponseDto.success("User profile retrieved", user));
    }

    /**
     * Health check endpoint
     * 
     * GET /auth/health
     */
    @GetMapping("/health")
    @Operation(summary = "Health check", description = "Check if authentication service is running")
    public ResponseEntity<ApiResponseDto<String>> healthCheck() {
        return ResponseEntity.ok(ApiResponseDto.success("Authentication service is running", "OK"));
    }
}