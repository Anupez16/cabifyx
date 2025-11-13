package com.cabifyx.controller;

import com.cabifyx.dto.ApiResponseDto;
import com.cabifyx.dto.RideRequestDto;
import com.cabifyx.entity.Ride;
import com.cabifyx.entity.User;
import com.cabifyx.service.AuthService;
import com.cabifyx.service.RideService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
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

import java.util.List;
import java.util.UUID;

/**
 * Ride Controller
 * Handles ride booking, status tracking, and lifecycle management
 * 
 * Endpoints:
 * - POST /ride/book - Book a new ride
 * - GET /ride/status/{rideId} - Get ride status
 * - GET /ride/my-rides - Get user's ride history
 * - PUT /ride/start/{rideId} - Start ride (driver)
 * - PUT /ride/complete/{rideId} - Complete ride (driver)
 * - DELETE /ride/cancel/{rideId} - Cancel ride
 */
@RestController
@RequestMapping("/ride")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Ride Management", description = "Endpoints for booking and managing rides")
public class RideController {

    private static final Logger logger = LoggerFactory.getLogger(RideController.class);

    @Autowired
    private RideService rideService;

    @Autowired
    private AuthService authService;

    /**
     * Book a new ride
     * 
     * POST /ride/book
     * Header: Authorization: Bearer {token}
     * 
     * Request Body:
     * {
     *   "pickup": "Airport",
     *   "destination": "Downtown",
     *   "vehicleType": "CAR",
     *   "rideType": "HAIL"
     * }
     * 
     * Response includes ride ID, fare, distance, and status
     */
    @PostMapping("/book")
    @Operation(summary = "Book a ride", description = "Book a new cab ride (private or shared)")
    public ResponseEntity<ApiResponseDto<Ride>> bookRide(
            @Valid @RequestBody RideRequestDto request) {
        
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();
        User user = authService.getCurrentUser(email);

        logger.info("Ride booking request from user: {} for route: {} to {}", 
                user.getId(), request.getPickup(), request.getDestination());

        Ride ride = rideService.bookRide(user.getId(), request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponseDto.success(
                        "Ride booked successfully! Searching for driver...", 
                        ride));
    }

    /**
     * Get ride status
     * 
     * GET /ride/status/{rideId}
     * Header: Authorization: Bearer {token}
     */
    @GetMapping("/status/{rideId}")
    @Operation(summary = "Get ride status", description = "Get current status of a ride")
    public ResponseEntity<ApiResponseDto<Ride>> getRideStatus(
            @PathVariable UUID rideId) {
        
        logger.info("Fetching status for ride: {}", rideId);

        Ride ride = rideService.getRideById(rideId);

        return ResponseEntity.ok(ApiResponseDto.success(
                "Ride status retrieved", 
                ride));
    }

    /**
     * Get user's ride history
     * 
     * GET /ride/my-rides
     * Header: Authorization: Bearer {token}
     */
    @GetMapping("/my-rides")
    @Operation(summary = "Get my rides", description = "Get authenticated user's ride history")
    public ResponseEntity<ApiResponseDto<List<Ride>>> getMyRides() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();
        User user = authService.getCurrentUser(email);

        logger.info("Fetching ride history for user: {}", user.getId());

        List<Ride> rides = rideService.getRidesByUser(user.getId());

        return ResponseEntity.ok(ApiResponseDto.success(
                String.format("Found %d rides", rides.size()), 
                rides));
    }

    /**
     * Start a ride (Driver only)
     * 
     * PUT /ride/start/{rideId}
     * Header: Authorization: Bearer {token}
     */
    @PutMapping("/start/{rideId}")
    @Operation(summary = "Start ride", description = "Driver starts the ride after picking up passenger")
    public ResponseEntity<ApiResponseDto<Ride>> startRide(
            @PathVariable UUID rideId) {
        
        logger.info("Starting ride: {}", rideId);

        try {
            Ride ride = rideService.startRide(rideId);

            return ResponseEntity.ok(ApiResponseDto.success(
                    "Ride started successfully", 
                    ride));
                    
        } catch (IllegalStateException e) {
            logger.error("Cannot start ride: {}", e.getMessage());
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponseDto.error(e.getMessage()));
        }
    }

    /**
     * Complete a ride (Driver only)
     * 
     * PUT /ride/complete/{rideId}
     * Header: Authorization: Bearer {token}
     * 
     * This will:
     * 1. Mark ride as completed
     * 2. Process payment
     * 3. Make driver available
     * 4. Send notification to user
     */
    @PutMapping("/complete/{rideId}")
    @Operation(summary = "Complete ride", description = "Driver completes the ride and processes payment")
    public ResponseEntity<ApiResponseDto<Ride>> completeRide(
            @PathVariable UUID rideId) {
        
        logger.info("Completing ride: {}", rideId);

        try {
            Ride ride = rideService.completeRide(rideId);

            return ResponseEntity.ok(ApiResponseDto.success(
                    "Ride completed and payment processed successfully", 
                    ride));
                    
        } catch (IllegalStateException e) {
            logger.error("Cannot complete ride: {}", e.getMessage());
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponseDto.error(e.getMessage()));
        }
    }

    /**
     * Cancel a ride
     * 
     * DELETE /ride/cancel/{rideId}
     * Header: Authorization: Bearer {token}
     */
    @DeleteMapping("/cancel/{rideId}")
    @Operation(summary = "Cancel ride", description = "Cancel a pending or assigned ride")
    public ResponseEntity<ApiResponseDto<Ride>> cancelRide(
            @PathVariable UUID rideId) {
        
        logger.info("Cancelling ride: {}", rideId);

        try {
            Ride ride = rideService.cancelRide(rideId);

            return ResponseEntity.ok(ApiResponseDto.success(
                    "Ride cancelled successfully", 
                    ride));
                    
        } catch (IllegalStateException e) {
            logger.error("Cannot cancel ride: {}", e.getMessage());
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponseDto.error(e.getMessage()));
        }
    }

    /**
     * Get ride by ID
     * 
     * GET /ride/{rideId}
     * Header: Authorization: Bearer {token}
     */
    @GetMapping("/{rideId}")
    @Operation(summary = "Get ride details", description = "Get detailed information about a specific ride")
    public ResponseEntity<ApiResponseDto<Ride>> getRideById(
            @PathVariable UUID rideId) {
        
        logger.info("Fetching ride details: {}", rideId);

        Ride ride = rideService.getRideById(rideId);

        return ResponseEntity.ok(ApiResponseDto.success(
                "Ride details retrieved", 
                ride));
    }
}