package com.cabifyx.entity;

import com.cabifyx.enums.DriverStatus;
import com.cabifyx.enums.VehicleType;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

/**
 * Driver entity representing cab drivers on the platform
 * 
 * Attributes:
 * - id: Unique identifier (usually same as User ID)
 * - name: Driver's full name
 * - vehicleType: CAR, AUTO, or BIKE
 * - vehicleNumber: Unique vehicle registration number
 * - status: AVAILABLE, ON_RIDE, or OFFLINE
 * - currentLocation: Current location of driver
 * - latitude/longitude: GPS coordinates for precise location
 * 
 * Note: Driver is linked to User entity through matching IDs
 */
@Entity
@Table(name = "drivers")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Driver {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private VehicleType vehicleType;

    @Column(nullable = false, unique = true)
    private String vehicleNumber;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DriverStatus status = DriverStatus.AVAILABLE;

    @Column(nullable = false)
    private String currentLocation;

    // GPS coordinates for precise location tracking
    @Column
    private Double latitude;

    @Column
    private Double longitude;

    /**
     * Mark driver as available for new rides
     */
    public void markAvailable() {
        this.status = DriverStatus.AVAILABLE;
    }

    /**
     * Mark driver as currently on a ride
     */
    public void markOnRide() {
        this.status = DriverStatus.ON_RIDE;
    }

    /**
     * Mark driver as offline (not accepting rides)
     */
    public void markOffline() {
        this.status = DriverStatus.OFFLINE;
    }

    /**
     * Check if driver is available
     */
    public boolean isAvailable() {
        return this.status == DriverStatus.AVAILABLE;
    }

    /**
     * Update driver location
     */
    public void updateLocation(String location, Double lat, Double lon) {
        this.currentLocation = location;
        this.latitude = lat;
        this.longitude = lon;
    }
}