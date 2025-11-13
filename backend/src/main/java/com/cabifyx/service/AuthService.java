package com.cabifyx.service;

import com.cabifyx.dto.AuthResponseDto;
import com.cabifyx.dto.LoginRequestDto;
import com.cabifyx.dto.RegisterRequestDto;
import com.cabifyx.entity.Driver;
import com.cabifyx.entity.User;
import com.cabifyx.enums.DriverStatus;
import com.cabifyx.enums.UserRole;
import com.cabifyx.exception.InvalidCredentialsException;
import com.cabifyx.repository.DriverRepository;
import com.cabifyx.repository.UserRepository;
import com.cabifyx.security.JwtTokenProvider;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Authentication service handling user registration and login
 * 
 * Features:
 * - User registration (USER, DRIVER, ADMIN roles)
 * - User login with JWT token generation
 * - Password encryption using BCrypt
 * - Driver profile creation for DRIVER role
 * - Initial wallet balance assignment
 */
@Service
public class AuthService {

    private static final Logger logger = LoggerFactory.getLogger(AuthService.class);
    private static final Double INITIAL_WALLET_BALANCE = 1000.0;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DriverRepository driverRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    @Autowired
    private AuthenticationManager authenticationManager;

    /**
     * Register a new user or driver
     * 
     * Steps:
     * 1. Check if email already exists
     * 2. Create user account with encrypted password
     * 3. Assign initial wallet balance
     * 4. If DRIVER role, create driver profile
     * 5. Generate JWT token
     * 6. Return authentication response
     */
    @Transactional
    public AuthResponseDto register(RegisterRequestDto request) {
        logger.info("Registering new user: {}", request.getEmail());

        // Check if user already exists
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email already registered");
        }

        // Create user entity
        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole() != null ? request.getRole() : UserRole.USER);
        user.setWalletBalance(INITIAL_WALLET_BALANCE);

        user = userRepository.save(user);

        // If registering as driver, create driver entry
        if (user.getRole() == UserRole.DRIVER) {
            if (request.getVehicleType() == null || request.getVehicleNumber() == null) {
                throw new IllegalArgumentException("Vehicle details required for driver registration");
            }

            Driver driver = new Driver();
            driver.setId(user.getId());
            driver.setName(user.getName());
            driver.setVehicleType(request.getVehicleType());
            driver.setVehicleNumber(request.getVehicleNumber());
            driver.setCurrentLocation(request.getCurrentLocation() != null ? request.getCurrentLocation() : "Unknown");
            driver.setStatus(DriverStatus.AVAILABLE);
            driverRepository.save(driver);

            logger.info("Driver profile created for user: {}", user.getEmail());
        }

        // Generate JWT token
        String token = jwtTokenProvider.generateTokenFromUsername(user.getEmail());

        logger.info("User registered successfully: {}", user.getEmail());

        return new AuthResponseDto(
                token,
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                user.getWalletBalance()
        );
    }

    /**
     * Authenticate user and generate JWT token
     * 
     * Steps:
     * 1. Authenticate credentials using Spring Security
     * 2. Generate JWT token
     * 3. Fetch user details
     * 4. Return authentication response
     */
    public AuthResponseDto login(LoginRequestDto request) {
        logger.info("User login attempt: {}", request.getEmail());

        try {
            // Authenticate user credentials
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.getEmail(),
                            request.getPassword()
                    )
            );

            // Generate JWT token
            String token = jwtTokenProvider.generateToken(authentication);

            // Get user details
            User user = userRepository.findByEmail(request.getEmail())
                    .orElseThrow(() -> new InvalidCredentialsException("User not found"));

            logger.info("User logged in successfully: {}", user.getEmail());

            return new AuthResponseDto(
                    token,
                    user.getId(),
                    user.getName(),
                    user.getEmail(),
                    user.getRole(),
                    user.getWalletBalance()
            );

        } catch (Exception ex) {
            logger.error("Login failed for user: {}", request.getEmail());
            throw new InvalidCredentialsException("Invalid email or password");
        }
    }

    /**
     * Get current authenticated user by email
     */
    public User getCurrentUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new InvalidCredentialsException("User not found"));
    }
}