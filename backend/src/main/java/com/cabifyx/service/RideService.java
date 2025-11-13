package com.cabifyx.service;

import com.cabifyx.dto.RideRequestDto;
import com.cabifyx.entity.Driver;
import com.cabifyx.entity.Ride;
import com.cabifyx.enums.NotificationType;
import com.cabifyx.enums.RideStatus;
import com.cabifyx.exception.ResourceNotFoundException;
import com.cabifyx.repository.RideRepository;
import com.cabifyx.util.DistanceCalculator;
import com.cabifyx.util.FareCalculator;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

/**
 * Ride service for managing cab hailing and ride lifecycle
 * 
 * Features:
 * - Book rides (HAIL type for private cabs)
 * - Async driver assignment
 * - Ride lifecycle management (WAITING → ASSIGNED → IN_PROGRESS → COMPLETED)
 * - Ride cancellation
 * - Payment processing integration
 * - Real-time notifications
 * 
 * Ride Flow:
 * 1. User books ride
 * 2. Calculate distance and fare
 * 3. Create ride with WAITING status
 * 4. Async: Find and assign driver
 * 5. Update to ASSIGNED status
 * 6. Driver starts ride (IN_PROGRESS)
 * 7. Driver completes ride (COMPLETED)
 * 8. Process payment
 * 9. Driver becomes available again
 */
@Service
public class RideService {

    private static final Logger logger = LoggerFactory.getLogger(RideService.class);

    @Autowired
    private RideRepository rideRepository;

    @Autowired
    private DriverService driverService;

    @Autowired
    private PaymentService paymentService;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private DistanceCalculator distanceCalculator;

    @Autowired
    private FareCalculator fareCalculator;

    /**
     * Book a new ride (hail flow)
     * 
     * Steps:
     * 1. Calculate distance between pickup and destination
     * 2. Calculate fare based on vehicle type and distance
     * 3. Create ride entity with WAITING status
     * 4. Start async driver assignment
     * 5. Notify user
     */
    @Transactional
    public Ride bookRide(UUID userId, RideRequestDto request) {
        logger.info("Booking ride for user: {} from {} to {}", userId, request.getPickup(), request.getDestination());

        // Calculate distance
        double distance = distanceCalculator.calculateDistance(request.getPickup(), request.getDestination());

        // Calculate fare
        double fare = fareCalculator.calculateFare(request.getVehicleType(), distance);

        // Create ride entity
        Ride ride = new Ride();
        ride.setUserId(userId);
        ride.setPickup(request.getPickup());
        ride.setDestination(request.getDestination());
        ride.setRideType(request.getRideType());
        ride.setVehicleType(request.getVehicleType());
        ride.setDistanceKm(distance);
        ride.setFare(fare);
        ride.setStatus(RideStatus.WAITING);

        ride = rideRepository.save(ride);

        logger.info("Ride created with ID: {}, Distance: {}km, Fare: ₹{}", ride.getId(), distance, fare);

        // Assign driver asynchronously
        assignDriverAsync(ride.getId(), request.getPickup(), request.getVehicleType());

        // Send notification
        notificationService.sendNotification(
                userId,
                String.format("Ride booked successfully! Searching for a driver... Estimated fare: ₹%.2f", fare),
                NotificationType.RIDE_UPDATE
        );

        return ride;
    }

    /**
     * Asynchronously assign driver to ride
     * Runs in background thread to avoid blocking user request
     */
    @Async
    public void assignDriverAsync(UUID rideId, String pickup, com.cabifyx.enums.VehicleType vehicleType) {
        try {
            logger.info("Searching for driver for ride: {}", rideId);

            // Simulate search delay (driver acceptance time)
            Thread.sleep(2000);

            // Find nearest available driver
            Driver driver = driverService.findNearestAvailableDriver(pickup, vehicleType);

            if (driver != null) {
                // Assign driver to ride
                Ride ride = rideRepository.findById(rideId)
                        .orElseThrow(() -> new ResourceNotFoundException("Ride not found"));

                ride.assignDriver(driver.getId());
                rideRepository.save(ride);

                // Update driver status
                driverService.markDriverOnRide(driver.getId());

                logger.info("Driver {} assigned to ride {}", driver.getId(), rideId);

                // Notify user
                notificationService.sendNotification(
                        ride.getUserId(),
                        String.format("Driver assigned! %s will pick you up shortly in %s (%s).", 
                                driver.getName(), 
                                driver.getVehicleType(), 
                                driver.getVehicleNumber()),
                        NotificationType.RIDE_UPDATE
                );
            } else {
                logger.warn("No driver available for ride: {}", rideId);
                notificationService.sendNotification(
                        rideRepository.findById(rideId).get().getUserId(),
                        "No drivers available at the moment. Please try again later.",
                        NotificationType.RIDE_UPDATE
                );
            }
        } catch (Exception e) {
            logger.error("Error assigning driver to ride: {}", rideId, e);
        }
    }

    /**
     * Start a ride
     * Called when driver picks up passenger
     */
    @Transactional
    public Ride startRide(UUID rideId) {
        logger.info("Starting ride: {}", rideId);

        Ride ride = getRideById(rideId);

        if (ride.getStatus() != RideStatus.ASSIGNED) {
            throw new IllegalStateException("Ride cannot be started. Current status: " + ride.getStatus());
        }

        ride.startRide();
        ride = rideRepository.save(ride);

        // Notify user
        notificationService.sendNotification(
                ride.getUserId(),
                "Your ride has started! Enjoy your trip.",
                NotificationType.RIDE_UPDATE
        );

        logger.info("Ride started successfully: {}", rideId);

        return ride;
    }

    /**
     * Complete a ride and process payment
     * Called when driver reaches destination
     */
    @Transactional
    public Ride completeRide(UUID rideId) {
        logger.info("Completing ride: {}", rideId);

        Ride ride = getRideById(rideId);

        if (ride.getStatus() != RideStatus.IN_PROGRESS) {
            throw new IllegalStateException("Ride cannot be completed. Current status: " + ride.getStatus());
        }

        ride.completeRide();
        ride = rideRepository.save(ride);

        // Process payment
        paymentService.processPayment(ride);

        // Make driver available again
        if (ride.getDriverId() != null) {
            driverService.markDriverAvailable(ride.getDriverId());
        }

        // Notify user
        notificationService.sendNotification(
                ride.getUserId(),
                String.format("Ride completed! Thank you for using CabifyX. Total fare: ₹%.2f", ride.getFare()),
                NotificationType.RIDE_UPDATE
        );

        logger.info("Ride completed successfully: {}", rideId);

        return ride;
    }

    /**
     * Cancel a ride
     * Can only cancel rides in WAITING or ASSIGNED status
     */
    @Transactional
    public Ride cancelRide(UUID rideId) {
        logger.info("Cancelling ride: {}", rideId);

        Ride ride = getRideById(rideId);

        if (ride.getStatus() == RideStatus.COMPLETED) {
            throw new IllegalStateException("Cannot cancel a completed ride");
        }

        if (ride.getStatus() == RideStatus.CANCELLED) {
            throw new IllegalStateException("Ride is already cancelled");
        }

        ride.cancelRide();
        ride = rideRepository.save(ride);

        // Make driver available again if assigned
        if (ride.getDriverId() != null) {
            driverService.markDriverAvailable(ride.getDriverId());
        }

        // Notify user
        notificationService.sendNotification(
                ride.getUserId(),
                "Your ride has been cancelled.",
                NotificationType.RIDE_UPDATE
        );

        logger.info("Ride cancelled: {}", rideId);

        return ride;
    }

    /**
     * Get ride by ID
     */
    public Ride getRideById(UUID rideId) {
        return rideRepository.findById(rideId)
                .orElseThrow(() -> new ResourceNotFoundException("Ride not found with id: " + rideId));
    }

    /**
     * Get rides by user
     */
    public List<Ride> getRidesByUser(UUID userId) {
        return rideRepository.findByUserId(userId);
    }

    /**
     * Get rides by driver
     */
    public List<Ride> getRidesByDriver(UUID driverId) {
        return rideRepository.findByDriverId(driverId);
    }

    /**
     * Get all rides (admin)
     */
    public List<Ride> getAllRides() {
        return rideRepository.findAll();
    }

    /**
     * Get rides by status
     */
    public List<Ride> getRidesByStatus(RideStatus status) {
        return rideRepository.findByStatus(status);
    }

    /**
     * Get total rides count
     */
    public Long getTotalRides() {
        return rideRepository.count();
    }

    /**
     * Get completed rides count
     */
    public Long getCompletedRidesCount() {
        return rideRepository.countByStatus(RideStatus.COMPLETED);
    }
}