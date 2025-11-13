package com.cabifyx.service;

import com.cabifyx.dto.JoinBenchRequestDto;
import com.cabifyx.entity.Ride;
import com.cabifyx.entity.ShareBench;
import com.cabifyx.enums.BenchStatus;
import com.cabifyx.enums.NotificationType;
import com.cabifyx.enums.RideStatus;
import com.cabifyx.enums.RideType;
import com.cabifyx.exception.ResourceNotFoundException;
import com.cabifyx.repository.RideRepository;
import com.cabifyx.repository.ShareBenchRepository;
import com.cabifyx.util.DistanceCalculator;
import com.cabifyx.util.FareCalculator;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

/**
 * Share service for managing shared ride benches and fare splitting
 * 
 * Features:
 * - Create/join share benches (waiting rooms)
 * - Match users with similar routes
 * - Real-time chat in benches
 * - User confirmation system ("GO" button)
 * - Automatic ride creation when all users confirm
 * - Fare splitting among users
 * 
 * Share Flow:
 * 1. User joins bench (creates if doesn't exist)
 * 2. Other users with same route join
 * 3. Users chat and coordinate
 * 4. Each user clicks "GO" to confirm
 * 5. When all confirm, system creates shared ride
 * 6. Fare is split equally among users
 * 7. Single driver picks up all users
 */
@Service
public class ShareService {

    private static final Logger logger = LoggerFactory.getLogger(ShareService.class);

    @Autowired
    private ShareBenchRepository shareBenchRepository;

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
     * Join or create a share bench
     * 
     * Steps:
     * 1. Search for existing bench with matching route
     * 2. If found, add user to existing bench
     * 3. If not found, create new bench
     * 4. Notify all users in bench
     */
    @Transactional
    public ShareBench joinBench(UUID userId, JoinBenchRequestDto request) {
        logger.info("User {} joining bench for route: {} to {}", userId, request.getPickup(), request.getDestination());

        // Search for existing matching bench
        List<ShareBench> matchingBenches = shareBenchRepository.findMatchingBenches(
                request.getPickup(),
                request.getDestination(),
                request.getVehicleType()
        );

        ShareBench bench;

        if (!matchingBenches.isEmpty()) {
            // Join existing bench
            bench = matchingBenches.get(0);
            
            if (bench.hasUser(userId)) {
                throw new IllegalStateException("You are already in this bench");
            }
            
            bench.addUser(userId);
            logger.info("User joined existing bench: {}", bench.getId());
        } else {
            // Create new bench
            bench = new ShareBench();
            bench.setPickup(request.getPickup());
            bench.setDestination(request.getDestination());
            bench.setVehicleType(request.getVehicleType());
            bench.setStatus(BenchStatus.WAITING);
            bench.addUser(userId);
            logger.info("Created new bench: {}", bench.getId());
        }

        bench = shareBenchRepository.save(bench);

        // Notify all users in bench
        notifyBenchUsers(bench, String.format("A new user joined the bench! Total users: %d", bench.getUserCount()));

        return bench;
    }

    /**
     * User confirms they want to proceed with shared ride
     * 
     * Steps:
     * 1. Add user to confirmed list
     * 2. Check if all users confirmed
     * 3. If yes, create shared ride
     */
    @Transactional
    public ShareBench confirmBench(UUID benchId, UUID userId) {
        logger.info("User {} confirming bench: {}", userId, benchId);

        ShareBench bench = getBenchById(benchId);

        if (!bench.hasUser(userId)) {
            throw new IllegalStateException("You are not in this bench");
        }

        if (bench.hasUserConfirmed(userId)) {
            throw new IllegalStateException("You have already confirmed");
        }

        bench.confirmUser(userId);
        bench = shareBenchRepository.save(bench);

        // Notify others about confirmation
        notifyBenchUsers(bench, String.format("User confirmed! (%d/%d ready)", 
                bench.getConfirmedCount(), bench.getUserCount()));

        // Check if all users confirmed
        if (bench.allUsersConfirmed()) {
            logger.info("All users confirmed for bench: {}", benchId);
            bench.markConfirmed();
            bench = shareBenchRepository.save(bench);

            // Create shared ride
            createSharedRide(bench);
        }

        return bench;
    }

    /**
     * Create shared ride after all users confirm
     * 
     * Steps:
     * 1. Calculate total distance and fare
     * 2. Split fare equally among users
     * 3. Find available driver
     * 4. Create ride for each user with split fare
     * 5. Mark bench as booked
     * 6. Notify all users
     */
    @Transactional
    public void createSharedRide(ShareBench bench) {
        logger.info("Creating shared ride for bench: {}", bench.getId());

        // Calculate total distance
        double totalDistance = distanceCalculator.calculateDistance(bench.getPickup(), bench.getDestination());

        // Calculate total fare
        double totalFare = fareCalculator.calculateFare(bench.getVehicleType(), totalDistance);

        // Calculate fare per user (equal split)
        double farePerUser = fareCalculator.calculateEqualSplit(totalFare, bench.getUsers().size());

        // Find driver
        var driver = driverService.findNearestAvailableDriver(bench.getPickup(), bench.getVehicleType());

        if (driver == null) {
            notifyBenchUsers(bench, "No drivers available. Please try again later.");
            return;
        }

        // Create ride for each user with split fare
        for (UUID userId : bench.getUsers()) {
            Ride ride = new Ride();
            ride.setUserId(userId);
            ride.setDriverId(driver.getId());
            ride.setPickup(bench.getPickup());
            ride.setDestination(bench.getDestination());
            ride.setRideType(RideType.SHARE);
            ride.setVehicleType(bench.getVehicleType());
            ride.setDistanceKm(totalDistance);
            ride.setFare(farePerUser);
            ride.setShareBenchId(bench.getId());
            ride.setStatus(RideStatus.ASSIGNED);

            rideRepository.save(ride);

            // Notify user
            notificationService.sendNotification(
                    userId,
                    String.format("Shared ride confirmed! Driver assigned: %s (%s). Your fare: ₹%.2f (Total: ₹%.2f split among %d users)", 
                            driver.getName(), 
                            driver.getVehicleNumber(),
                            farePerUser, 
                            totalFare, 
                            bench.getUserCount()),
                    NotificationType.RIDE_UPDATE
            );
        }

        // Mark driver as on ride
        driverService.markDriverOnRide(driver.getId());

        // Mark bench as booked
        bench.markBooked();
        shareBenchRepository.save(bench);

        logger.info("Shared ride created successfully for bench: {}", bench.getId());
    }

    /**
     * Get bench by ID
     */
    public ShareBench getBenchById(UUID benchId) {
        return shareBenchRepository.findById(benchId)
                .orElseThrow(() -> new ResourceNotFoundException("Bench not found with id: " + benchId));
    }

    /**
     * Get all waiting benches
     */
    public List<ShareBench> getWaitingBenches() {
        return shareBenchRepository.findByStatus(BenchStatus.WAITING);
    }

    /**
     * Leave a bench
     * 
     * Steps:
     * 1. Remove user from bench
     * 2. If no users left, delete bench
     * 3. Otherwise, notify remaining users
     */
    @Transactional
    public void leaveBench(UUID benchId, UUID userId) {
        logger.info("User {} leaving bench: {}", userId, benchId);

        ShareBench bench = getBenchById(benchId);
        
        if (!bench.hasUser(userId)) {
            throw new IllegalStateException("You are not in this bench");
        }
        
        bench.removeUser(userId);

        // Delete bench if no users left
        if (bench.getUsers().isEmpty()) {
            shareBenchRepository.delete(bench);
            logger.info("Bench deleted as no users remaining: {}", benchId);
        } else {
            shareBenchRepository.save(bench);
            notifyBenchUsers(bench, String.format("A user left the bench. Remaining: %d", bench.getUserCount()));
        }
    }

    /**
     * Notify all users in a bench
     */
    private void notifyBenchUsers(ShareBench bench, String message) {
        for (UUID userId : bench.getUsers()) {
            notificationService.sendNotification(userId, message, NotificationType.RIDE_UPDATE);
        }
    }

    /**
     * Get bench details with user count
     */
    public ShareBench getBenchWithDetails(UUID benchId) {
        ShareBench bench = getBenchById(benchId);
        logger.info("Bench {} has {} users, {} confirmed", 
                benchId, bench.getUserCount(), bench.getConfirmedCount());
        return bench;
    }
}