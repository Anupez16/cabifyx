package com.cabifyx.service;

import com.cabifyx.entity.Driver;
import com.cabifyx.enums.DriverStatus;
import com.cabifyx.enums.VehicleType;
import com.cabifyx.exception.ResourceNotFoundException;
import com.cabifyx.repository.DriverRepository;
import com.cabifyx.util.DistanceCalculator;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Random;
import java.util.UUID;

/**
 * Driver service for managing driver operations and assignments
 * 
 * Features:
 * - Find available drivers by vehicle type
 * - Driver assignment algorithm (currently random, can be upgraded)
 * - Update driver status (AVAILABLE, ON_RIDE, OFFLINE)
 * - Driver location management
 * - Driver analytics
 */
@Service
public class DriverService {

    private static final Logger logger = LoggerFactory.getLogger(DriverService.class);

    @Autowired
    private DriverRepository driverRepository;

    @Autowired
    private DistanceCalculator distanceCalculator;

    private final Random random = new Random();

    /**
     * Find nearest available driver for a given vehicle type
     * 
     * Current Algorithm: Random selection from available drivers
     * 
     * Future Enhancement: Use actual GPS coordinates to find nearest driver
     * - Calculate distance from driver to pickup
     * - Sort by distance
     * - Return closest available driver
     * 
     * @return Driver object or null if no driver available
     */
    public Driver findNearestAvailableDriver(String pickup, VehicleType vehicleType) {
        logger.info("Finding nearest available driver for vehicle type: {} at location: {}", vehicleType, pickup);
        
        List<Driver> availableDrivers = driverRepository.findByStatusAndVehicleType(
                DriverStatus.AVAILABLE, vehicleType);
        
        if (availableDrivers.isEmpty()) {
            logger.warn("No available drivers found for vehicle type: {}", vehicleType);
            return null;
        }

        // Mock logic: select random driver
        // TODO: In production, calculate actual distance and select nearest
        Driver nearestDriver = availableDrivers.get(random.nextInt(availableDrivers.size()));
        
        logger.info("Found driver: {} with vehicle: {}", nearestDriver.getName(), nearestDriver.getVehicleNumber());
        return nearestDriver;
    }

    /**
     * Update driver status
     */
    @Transactional
    public void updateDriverStatus(UUID driverId, DriverStatus status) {
        logger.info("Updating driver status: {} to {}", driverId, status);
        
        Driver driver = driverRepository.findById(driverId)
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found with id: " + driverId));
        
        driver.setStatus(status);
        driverRepository.save(driver);
        
        logger.info("Driver status updated successfully");
    }

    /**
     * Mark driver as available
     */
    @Transactional
    public void markDriverAvailable(UUID driverId) {
        updateDriverStatus(driverId, DriverStatus.AVAILABLE);
    }

    /**
     * Mark driver as on ride
     */
    @Transactional
    public void markDriverOnRide(UUID driverId) {
        updateDriverStatus(driverId, DriverStatus.ON_RIDE);
    }

    /**
     * Mark driver as offline
     */
    @Transactional
    public void markDriverOffline(UUID driverId) {
        updateDriverStatus(driverId, DriverStatus.OFFLINE);
    }

    /**
     * Get driver by ID
     */
    public Driver getDriverById(UUID driverId) {
        return driverRepository.findById(driverId)
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found with id: " + driverId));
    }

    /**
     * Get all available drivers
     */
    public List<Driver> getAvailableDrivers() {
        return driverRepository.findByStatus(DriverStatus.AVAILABLE);
    }

    /**
     * Get all drivers (for admin)
     */
    public List<Driver> getAllDrivers() {
        return driverRepository.findAll();
    }

    /**
     * Count drivers by status
     */
    public Long countDriversByStatus(DriverStatus status) {
        return driverRepository.countByStatus(status);
    }

    /**
     * Update driver location
     */
    @Transactional
    public void updateDriverLocation(UUID driverId, String location, Double latitude, Double longitude) {
        logger.info("Updating driver location: {}", driverId);
        
        Driver driver = getDriverById(driverId);
        driver.updateLocation(location, latitude, longitude);
        driverRepository.save(driver);
        
        logger.info("Driver location updated to: {}", location);
    }

    /**
     * Get driver statistics
     */
    public Long getTotalDrivers() {
        return driverRepository.count();
    }

    /**
     * Get active drivers count
     */
    public Long getActiveDriversCount() {
        return countDriversByStatus(DriverStatus.AVAILABLE) + countDriversByStatus(DriverStatus.ON_RIDE);
    }
}