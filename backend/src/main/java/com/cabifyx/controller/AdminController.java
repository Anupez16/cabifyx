package com.cabifyx.controller;

import com.cabifyx.dto.AdminStatsDto;
import com.cabifyx.dto.ApiResponseDto;
import com.cabifyx.entity.Driver;
import com.cabifyx.entity.Ride;
import com.cabifyx.entity.User;
import com.cabifyx.enums.DriverStatus;
import com.cabifyx.enums.RideStatus;
import com.cabifyx.service.AdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * Admin Controller
 * Handles admin dashboard, analytics, and platform management
 * 
 * All endpoints require ADMIN role
 * 
 * Endpoints:
 * - GET /admin/stats - Platform statistics
 * - GET /admin/users - All users
 * - GET /admin/drivers - All drivers
 * - GET /admin/rides - All rides
 * - PUT /admin/driver/{id}/status - Update driver status
 * - GET /admin/analytics - Detailed analytics
 */
@RestController
@RequestMapping("/admin")
@SecurityRequirement(name = "bearerAuth")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin", description = "Admin dashboard and management endpoints (ADMIN role required)")
public class AdminController {

    private static final Logger logger = LoggerFactory.getLogger(AdminController.class);

    @Autowired
    private AdminService adminService;

    /**
     * Get platform statistics
     * 
     * GET /admin/stats
     * Header: Authorization: Bearer {token}
     * Role: ADMIN
     * 
     * Returns:
     * - Total users
     * - Total drivers
     * - Active drivers
     * - Total rides
     * - Completed rides
     * - Total revenue
     */
    @GetMapping("/stats")
    @Operation(summary = "Get platform stats", description = "Get platform statistics for admin dashboard")
    public ResponseEntity<ApiResponseDto<AdminStatsDto>> getPlatformStats() {
        logger.info("Admin fetching platform statistics");

        AdminStatsDto stats = adminService.getPlatformStats();

        return ResponseEntity.ok(ApiResponseDto.success(
                "Platform statistics retrieved", 
                stats));
    }

    /**
     * Get all users
     * 
     * GET /admin/users
     * Header: Authorization: Bearer {token}
     * Role: ADMIN
     */
    @GetMapping("/users")
    @Operation(summary = "Get all users", description = "Get list of all registered users")
    public ResponseEntity<ApiResponseDto<List<User>>> getAllUsers() {
        logger.info("Admin fetching all users");

        List<User> users = adminService.getAllUsers();

        return ResponseEntity.ok(ApiResponseDto.success(
                String.format("Found %d users", users.size()), 
                users));
    }

    /**
     * Get all drivers
     * 
     * GET /admin/drivers
     * Header: Authorization: Bearer {token}
     * Role: ADMIN
     */
    @GetMapping("/drivers")
    @Operation(summary = "Get all drivers", description = "Get list of all drivers with status")
    public ResponseEntity<ApiResponseDto<List<Driver>>> getAllDrivers() {
        logger.info("Admin fetching all drivers");

        List<Driver> drivers = adminService.getAllDrivers();

        return ResponseEntity.ok(ApiResponseDto.success(
                String.format("Found %d drivers", drivers.size()), 
                drivers));
    }

    /**
     * Get available drivers
     * 
     * GET /admin/drivers/available
     * Header: Authorization: Bearer {token}
     * Role: ADMIN
     */
    @GetMapping("/drivers/available")
    @Operation(summary = "Get available drivers", description = "Get list of currently available drivers")
    public ResponseEntity<ApiResponseDto<List<Driver>>> getAvailableDrivers() {
        logger.info("Admin fetching available drivers");

        List<Driver> drivers = adminService.getAvailableDrivers();

        return ResponseEntity.ok(ApiResponseDto.success(
                String.format("Found %d available drivers", drivers.size()), 
                drivers));
    }

    /**
     * Get all rides
     * 
     * GET /admin/rides
     * Header: Authorization: Bearer {token}
     * Role: ADMIN
     */
    @GetMapping("/rides")
    @Operation(summary = "Get all rides", description = "Get list of all rides")
    public ResponseEntity<ApiResponseDto<List<Ride>>> getAllRides() {
        logger.info("Admin fetching all rides");

        List<Ride> rides = adminService.getAllRides();

        return ResponseEntity.ok(ApiResponseDto.success(
                String.format("Found %d rides", rides.size()), 
                rides));
    }

    /**
     * Get rides by status
     * 
     * GET /admin/rides/status/{status}
     * Header: Authorization: Bearer {token}
     * Role: ADMIN
     * 
     * Status values: WAITING, ASSIGNED, IN_PROGRESS, COMPLETED, CANCELLED
     */
    @GetMapping("/rides/status/{status}")
    @Operation(summary = "Get rides by status", description = "Get rides filtered by status")
    public ResponseEntity<ApiResponseDto<List<Ride>>> getRidesByStatus(
            @PathVariable RideStatus status) {
        
        logger.info("Admin fetching rides with status: {}", status);

        List<Ride> rides = adminService.getRidesByStatus(status);

        return ResponseEntity.ok(ApiResponseDto.success(
                String.format("Found %d rides with status %s", rides.size(), status), 
                rides));
    }

    /**
     * Update driver status
     * 
     * PUT /admin/driver/{driverId}/status
     * Header: Authorization: Bearer {token}
     * Role: ADMIN
     * 
     * Request Params:
     * - status: AVAILABLE, ON_RIDE, or OFFLINE
     */
    @PutMapping("/driver/{driverId}/status")
    @Operation(summary = "Update driver status", description = "Manually update driver availability status")
    public ResponseEntity<ApiResponseDto<Driver>> updateDriverStatus(
            @PathVariable UUID driverId,
            @RequestParam DriverStatus status) {
        
        logger.info("Admin updating driver {} status to {}", driverId, status);

        Driver driver = adminService.updateDriverStatus(driverId, status);

        return ResponseEntity.ok(ApiResponseDto.success(
                String.format("Driver status updated to %s", status), 
                driver));
    }

    /**
     * Get detailed analytics
     * 
     * GET /admin/analytics
     * Header: Authorization: Bearer {token}
     * Role: ADMIN
     * 
     * Returns detailed text report with:
     * - User statistics
     * - Driver statistics
     * - Ride statistics
     * - Revenue metrics
     * - Completion rates
     */
    @GetMapping("/analytics")
    @Operation(summary = "Get detailed analytics", description = "Get comprehensive platform analytics report")
    public ResponseEntity<ApiResponseDto<String>> getDetailedAnalytics() {
        logger.info("Admin fetching detailed analytics");

        String analytics = adminService.getDetailedAnalytics();

        return ResponseEntity.ok(ApiResponseDto.success(
                "Analytics report generated", 
                analytics));
    }

    /**
     * Get revenue statistics
     * 
     * GET /admin/revenue
     * Header: Authorization: Bearer {token}
     * Role: ADMIN
     */
    @GetMapping("/revenue")
    @Operation(summary = "Get revenue", description = "Get total platform revenue")
    public ResponseEntity<ApiResponseDto<Double>> getTotalRevenue() {
        logger.info("Admin fetching revenue statistics");

        Double revenue = adminService.getTotalRevenue();

        return ResponseEntity.ok(ApiResponseDto.success(
                String.format("Total revenue: ₹%.2f", revenue), 
                revenue));
    }

    /**
     * Get ride completion rate
     * 
     * GET /admin/metrics/completion-rate
     * Header: Authorization: Bearer {token}
     * Role: ADMIN
     */
    @GetMapping("/metrics/completion-rate")
    @Operation(summary = "Get completion rate", description = "Get ride completion percentage")
    public ResponseEntity<ApiResponseDto<Double>> getCompletionRate() {
        logger.info("Admin fetching completion rate");

        Double rate = adminService.getRideCompletionRate();

        return ResponseEntity.ok(ApiResponseDto.success(
                String.format("Ride completion rate: %.2f%%", rate), 
                rate));
    }

    /**
     * Get driver availability rate
     * 
     * GET /admin/metrics/availability-rate
     * Header: Authorization: Bearer {token}
     * Role: ADMIN
     */
    @GetMapping("/metrics/availability-rate")
    @Operation(summary = "Get availability rate", description = "Get driver availability percentage")
    public ResponseEntity<ApiResponseDto<Double>> getAvailabilityRate() {
        logger.info("Admin fetching availability rate");

        Double rate = adminService.getDriverAvailabilityRate();

        return ResponseEntity.ok(ApiResponseDto.success(
                String.format("Driver availability rate: %.2f%%", rate), 
                rate));
    }
}