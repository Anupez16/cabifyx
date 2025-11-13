package com.cabifyx.service;

import com.cabifyx.dto.AdminStatsDto;
import com.cabifyx.entity.Driver;
import com.cabifyx.entity.Ride;
import com.cabifyx.entity.User;
import com.cabifyx.enums.DriverStatus;
import com.cabifyx.enums.RideStatus;
import com.cabifyx.enums.UserRole;
import com.cabifyx.repository.DriverRepository;
import com.cabifyx.repository.RideRepository;
import com.cabifyx.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

/**
 * Admin service for platform management and analytics
 * 
 * Features:
 * - Platform statistics and analytics
 * - User management
 * - Driver management
 * - Ride monitoring
 * - Revenue tracking
 * - System health metrics
 * 
 * Admin Dashboard Metrics:
 * - Total users, drivers, rides
 * - Active drivers
 * - Completed rides
 * - Total revenue
 * - Conversion rates
 */
@Service
public class AdminService {

    private static final Logger logger = LoggerFactory.getLogger(AdminService.class);

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DriverRepository driverRepository;

    @Autowired
    private RideRepository rideRepository;

    @Autowired
    private PaymentService paymentService;

    @Autowired
    private DriverService driverService;

    /**
     * Get platform statistics for admin dashboard
     * 
     * Returns:
     * - Total users (excluding drivers and admins)
     * - Total drivers
     * - Active drivers (AVAILABLE + ON_RIDE)
     * - Total rides
     * - Completed rides
     * - Total revenue
     */
    public AdminStatsDto getPlatformStats() {
        logger.info("Fetching platform statistics");

        Long totalUsers = userRepository.countByRole(UserRole.USER);
        Long totalDrivers = userRepository.countByRole(UserRole.DRIVER);
        Long activeDrivers = driverService.getActiveDriversCount();
        Long totalRides = rideRepository.count();
        Long completedRides = rideRepository.countByStatus(RideStatus.COMPLETED);
        Double totalRevenue = paymentService.calculateTotalRevenue();

        logger.info("Platform Stats - Users: {}, Drivers: {}, Active Drivers: {}, Rides: {}, Revenue: ₹{}", 
                totalUsers, totalDrivers, activeDrivers, totalRides, totalRevenue);

        return new AdminStatsDto(
                totalUsers,
                totalDrivers,
                activeDrivers,
                totalRides,
                completedRides,
                totalRevenue
        );
    }

    /**
     * Get all users (excluding admins)
     */
    public List<User> getAllUsers() {
        logger.info("Fetching all users");
        return userRepository.findByRole(UserRole.USER);
    }

    /**
     * Get all drivers
     */
    public List<Driver> getAllDrivers() {
        logger.info("Fetching all drivers");
        return driverRepository.findAll();
    }

    /**
     * Get all rides
     */
    public List<Ride> getAllRides() {
        logger.info("Fetching all rides");
        return rideRepository.findAll();
    }

    /**
     * Get rides by status
     */
    public List<Ride> getRidesByStatus(RideStatus status) {
        logger.info("Fetching rides with status: {}", status);
        return rideRepository.findByStatus(status);
    }

    /**
     * Get available drivers
     */
    public List<Driver> getAvailableDrivers() {
        return driverRepository.findByStatus(DriverStatus.AVAILABLE);
    }

    /**
     * Get drivers on ride
     */
    public List<Driver> getDriversOnRide() {
        return driverRepository.findByStatus(DriverStatus.ON_RIDE);
    }

    /**
     * Get offline drivers
     */
    public List<Driver> getOfflineDrivers() {
        return driverRepository.findByStatus(DriverStatus.OFFLINE);
    }

    /**
     * Update driver status (admin action)
     */
    @Transactional
    public Driver updateDriverStatus(UUID driverId, DriverStatus status) {
        logger.info("Admin updating driver {} status to {}", driverId, status);
        
        driverService.updateDriverStatus(driverId, status);
        
        return driverService.getDriverById(driverId);
    }

    /**
     * Get revenue statistics
     */
    public Double getTotalRevenue() {
        return paymentService.calculateTotalRevenue();
    }

    /**
     * Get ride completion rate
     */
    public Double getRideCompletionRate() {
        Long totalRides = rideRepository.count();
        if (totalRides == 0) {
            return 0.0;
        }
        Long completedRides = rideRepository.countByStatus(RideStatus.COMPLETED);
        return (completedRides.doubleValue() / totalRides.doubleValue()) * 100;
    }

    /**
     * Get driver availability rate
     */
    public Double getDriverAvailabilityRate() {
        Long totalDrivers = driverRepository.count();
        if (totalDrivers == 0) {
            return 0.0;
        }
        Long availableDrivers = driverRepository.countByStatus(DriverStatus.AVAILABLE);
        return (availableDrivers.doubleValue() / totalDrivers.doubleValue()) * 100;
    }

    /**
     * Get average fare per ride
     */
    public Double getAverageFarePerRide() {
        Double totalRevenue = getTotalRevenue();
        Long completedRides = rideRepository.countByStatus(RideStatus.COMPLETED);
        
        if (completedRides == 0) {
            return 0.0;
        }
        
        return totalRevenue / completedRides;
    }

    /**
     * Get pending rides count
     */
    public Long getPendingRidesCount() {
        return rideRepository.countByStatus(RideStatus.WAITING);
    }

    /**
     * Get cancelled rides count
     */
    public Long getCancelledRidesCount() {
        return rideRepository.countByStatus(RideStatus.CANCELLED);
    }

    /**
     * Get detailed analytics
     */
    public String getDetailedAnalytics() {
        AdminStatsDto stats = getPlatformStats();
        Double completionRate = getRideCompletionRate();
        Double availabilityRate = getDriverAvailabilityRate();
        Double avgFare = getAverageFarePerRide();
        Long pendingRides = getPendingRidesCount();
        Long cancelledRides = getCancelledRidesCount();

        StringBuilder analytics = new StringBuilder();
        analytics.append("=== CabifyX Platform Analytics ===\n\n");
        analytics.append(String.format("Total Users: %d\n", stats.getTotalUsers()));
        analytics.append(String.format("Total Drivers: %d\n", stats.getTotalDrivers()));
        analytics.append(String.format("Active Drivers: %d (%.2f%% availability)\n", 
                stats.getActiveDrivers(), availabilityRate));
        analytics.append(String.format("\nTotal Rides: %d\n", stats.getTotalRides()));
        analytics.append(String.format("Completed Rides: %d (%.2f%% completion rate)\n", 
                stats.getCompletedRides(), completionRate));
        analytics.append(String.format("Pending Rides: %d\n", pendingRides));
        analytics.append(String.format("Cancelled Rides: %d\n", cancelledRides));
        analytics.append(String.format("\nTotal Revenue: ₹%.2f\n", stats.getTotalRevenue()));
        analytics.append(String.format("Average Fare: ₹%.2f\n", avgFare));

        return analytics.toString();
    }

    /**
     * Delete user (admin action - use with caution)
     */
    @Transactional
    public void deleteUser(UUID userId) {
        logger.warn("Admin deleting user: {}", userId);
        userRepository.deleteById(userId);
    }

    /**
     * Delete driver (admin action - use with caution)
     */
    @Transactional
    public void deleteDriver(UUID driverId) {
        logger.warn("Admin deleting driver: {}", driverId);
        driverRepository.deleteById(driverId);
    }
}