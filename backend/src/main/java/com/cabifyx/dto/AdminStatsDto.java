package com.cabifyx.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

/**
 * Data Transfer Object for admin dashboard statistics
 * 
 * Used in: GET /admin/stats
 * 
 * Provides overview of platform metrics for admin dashboard
 * 
 * Example JSON Response:
 * {
 *   "totalUsers": 1523,
 *   "totalDrivers": 342,
 *   "activeDrivers": 87,
 *   "totalRides": 8945,
 *   "completedRides": 8234,
 *   "totalRevenue": 234567.50
 * }
 * 
 * Dashboard can display:
 * - User growth metrics
 * - Driver availability rate: activeDrivers/totalDrivers
 * - Ride completion rate: completedRides/totalRides
 * - Average revenue per ride: totalRevenue/completedRides
 * - Platform health indicators
 */
@Data
@AllArgsConstructor
public class AdminStatsDto {
    
    private Long totalUsers;
    private Long totalDrivers;
    private Long activeDrivers;
    private Long totalRides;
    private Long completedRides;
    private Double totalRevenue;
}