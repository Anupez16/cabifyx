package com.cabifyx.controller;

import com.cabifyx.dto.ApiResponseDto;
import com.cabifyx.dto.JoinBenchRequestDto;
import com.cabifyx.entity.ShareBench;
import com.cabifyx.entity.User;
import com.cabifyx.service.AuthService;
import com.cabifyx.service.ShareService;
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
 * Share Controller
 * Handles shared ride benches, user coordination, and fare splitting
 * 
 * Endpoints:
 * - POST /share/join - Join or create a share bench
 * - GET /share/bench/{benchId} - Get bench details
 * - POST /share/confirm/{benchId} - Confirm readiness for shared ride
 * - DELETE /share/leave/{benchId} - Leave a bench
 * - GET /share/waiting - Get all waiting benches
 */
@RestController
@RequestMapping("/share")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Shared Rides", description = "Endpoints for managing shared ride benches")
public class ShareController {

    private static final Logger logger = LoggerFactory.getLogger(ShareController.class);

    @Autowired
    private ShareService shareService;

    @Autowired
    private AuthService authService;

    /**
     * Join or create a share bench
     * 
     * POST /share/join
     * Header: Authorization: Bearer {token}
     * 
     * Request Body:
     * {
     *   "pickup": "Airport",
     *   "destination": "Downtown",
     *   "vehicleType": "CAR"
     * }
     * 
     * Flow:
     * 1. System searches for existing bench with same route
     * 2. If found, user joins that bench
     * 3. If not found, new bench is created
     * 4. Users can chat and coordinate
     * 5. Each user clicks "confirm" when ready
     * 6. When all confirm, shared ride is booked
     */
    @PostMapping("/join")
    @Operation(summary = "Join share bench", description = "Join existing bench or create new one for shared ride")
    public ResponseEntity<ApiResponseDto<ShareBench>> joinBench(
            @Valid @RequestBody JoinBenchRequestDto request) {
        
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();
        User user = authService.getCurrentUser(email);

        logger.info("User {} joining share bench for route: {} to {}", 
                user.getId(), request.getPickup(), request.getDestination());

        try {
            ShareBench bench = shareService.joinBench(user.getId(), request);

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(ApiResponseDto.success(
                            String.format("Joined bench successfully! %d user(s) waiting", bench.getUserCount()), 
                            bench));
                            
        } catch (IllegalStateException e) {
            logger.error("Cannot join bench: {}", e.getMessage());
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponseDto.error(e.getMessage()));
        }
    }

    /**
     * Get bench details
     * 
     * GET /share/bench/{benchId}
     * Header: Authorization: Bearer {token}
     * 
     * Returns:
     * - Bench ID
     * - Pickup and destination
     * - List of users
     * - List of confirmed users
     * - Status
     */
    @GetMapping("/bench/{benchId}")
    @Operation(summary = "Get bench details", description = "Get information about a specific share bench")
    public ResponseEntity<ApiResponseDto<ShareBench>> getBench(
            @PathVariable UUID benchId) {
        
        logger.info("Fetching bench details: {}", benchId);

        ShareBench bench = shareService.getBenchWithDetails(benchId);

        return ResponseEntity.ok(ApiResponseDto.success(
                String.format("Bench has %d users, %d confirmed", 
                        bench.getUserCount(), bench.getConfirmedCount()), 
                bench));
    }

    /**
     * Confirm readiness for shared ride (click "GO" button)
     * 
     * POST /share/confirm/{benchId}
     * Header: Authorization: Bearer {token}
     * 
     * When all users confirm:
     * 1. System finds available driver
     * 2. Creates shared ride for all users
     * 3. Splits fare equally
     * 4. Notifies all users
     */
    @PostMapping("/confirm/{benchId}")
    @Operation(summary = "Confirm bench", description = "Confirm you're ready to proceed with shared ride")
    public ResponseEntity<ApiResponseDto<ShareBench>> confirmBench(
            @PathVariable UUID benchId) {
        
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();
        User user = authService.getCurrentUser(email);

        logger.info("User {} confirming bench: {}", user.getId(), benchId);

        try {
            ShareBench bench = shareService.confirmBench(benchId, user.getId());

            String message;
            if (bench.allUsersConfirmed()) {
                message = "All users confirmed! Creating shared ride...";
            } else {
                message = String.format("You've confirmed! Waiting for others... (%d/%d ready)", 
                        bench.getConfirmedCount(), bench.getUserCount());
            }

            return ResponseEntity.ok(ApiResponseDto.success(message, bench));
            
        } catch (IllegalStateException e) {
            logger.error("Cannot confirm bench: {}", e.getMessage());
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponseDto.error(e.getMessage()));
        }
    }

    /**
     * Leave a bench
     * 
     * DELETE /share/leave/{benchId}
     * Header: Authorization: Bearer {token}
     */
    @DeleteMapping("/leave/{benchId}")
    @Operation(summary = "Leave bench", description = "Leave a share bench you've joined")
    public ResponseEntity<ApiResponseDto<Void>> leaveBench(
            @PathVariable UUID benchId) {
        
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();
        User user = authService.getCurrentUser(email);

        logger.info("User {} leaving bench: {}", user.getId(), benchId);

        try {
            shareService.leaveBench(benchId, user.getId());

            return ResponseEntity.ok(ApiResponseDto.success("Left bench successfully"));
            
        } catch (IllegalStateException e) {
            logger.error("Cannot leave bench: {}", e.getMessage());
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponseDto.error(e.getMessage()));
        }
    }

    /**
     * Get all waiting benches
     * 
     * GET /share/waiting
     * Header: Authorization: Bearer {token}
     * 
     * Returns list of benches that are still waiting for users
     */
    @GetMapping("/waiting")
    @Operation(summary = "Get waiting benches", description = "Get all benches waiting for users to join")
    public ResponseEntity<ApiResponseDto<List<ShareBench>>> getWaitingBenches() {
        logger.info("Fetching all waiting benches");

        List<ShareBench> benches = shareService.getWaitingBenches();

        return ResponseEntity.ok(ApiResponseDto.success(
                String.format("Found %d waiting benches", benches.size()), 
                benches));
    }
}