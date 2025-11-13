package com.cabifyx.entity;

import com.cabifyx.enums.RideStatus;
import com.cabifyx.enums.RideType;
import com.cabifyx.enums.VehicleType;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.util.UUID;

/**
 * Ride entity representing individual cab rides (both hail and share)
 * 
 * Lifecycle: WAITING → ASSIGNED → IN_PROGRESS → COMPLETED/CANCELLED
 * 
 * Attributes:
 * - id: Unique ride identifier
 * - userId: User who booked the ride
 * - driverId: Assigned driver (null until assigned)
 * - pickup: Pickup location
 * - destination: Drop-off location
 * - rideType: HAIL (private) or SHARE (shared)
 * - vehicleType: CAR, AUTO, or BIKE
 * - fare: Total fare amount
 * - status: Current ride status
 * - distanceKm: Total distance in kilometers
 * - shareBenchId: Link to share bench (if shared ride)
 * - Timestamps: created, updated, started, completed
 */
@Entity
@Table(name = "rides")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Ride {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private UUID userId;

    @Column
    private UUID driverId; // Nullable until driver is assigned

    @Column(nullable = false)
    private String pickup;

    @Column(nullable = false)
    private String destination;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RideType rideType;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private VehicleType vehicleType;

    @Column(nullable = false)
    private Double fare = 0.0;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RideStatus status = RideStatus.WAITING;

    @Column(nullable = false)
    private Double distanceKm = 0.0;

    @Column
    private UUID shareBenchId; // Link to bench if shared ride

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    private Instant updatedAt;

    @Column
    private Instant startedAt;

    @Column
    private Instant completedAt;

    /**
     * Assign driver to this ride
     */
    public void assignDriver(UUID driverId) {
        this.driverId = driverId;
        this.status = RideStatus.ASSIGNED;
    }

    /**
     * Start the ride (driver picked up passenger)
     */
    public void startRide() {
        this.status = RideStatus.IN_PROGRESS;
        this.startedAt = Instant.now();
    }

    /**
     * Complete the ride successfully
     */
    public void completeRide() {
        this.status = RideStatus.COMPLETED;
        this.completedAt = Instant.now();
    }

    /**
     * Cancel the ride
     */
    public void cancelRide() {
        this.status = RideStatus.CANCELLED;
    }

    /**
     * Check if ride is active (assigned or in progress)
     */
    public boolean isActive() {
        return this.status == RideStatus.ASSIGNED || this.status == RideStatus.IN_PROGRESS;
    }

    /**
     * Check if ride is completed
     */
    public boolean isCompleted() {
        return this.status == RideStatus.COMPLETED;
    }

    /**
     * Check if ride can be cancelled
     */
    public boolean canBeCancelled() {
        return this.status == RideStatus.WAITING || this.status == RideStatus.ASSIGNED;
    }
}