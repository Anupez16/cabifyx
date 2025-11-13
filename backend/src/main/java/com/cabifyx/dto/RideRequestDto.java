package com.cabifyx.dto;

import com.cabifyx.enums.RideType;
import com.cabifyx.enums.VehicleType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

/**
 * Data Transfer Object for ride booking requests
 * 
 * Used in: POST /ride/book
 * 
 * Supports both:
 * - HAIL: Private cab ride (single user)
 * - SHARE: Shared ride (will join/create bench)
 * 
 * Example JSON for Private Ride:
 * {
 *   "pickup": "Airport",
 *   "destination": "Downtown",
 *   "vehicleType": "CAR",
 *   "rideType": "HAIL"
 * }
 * 
 * Example JSON for Shared Ride:
 * {
 *   "pickup": "Railway Station",
 *   "destination": "Mall",
 *   "vehicleType": "AUTO",
 *   "rideType": "SHARE"
 * }
 * 
 * Vehicle Types: CAR, AUTO, BIKE
 * Ride Types: HAIL, SHARE
 */
@Data
public class RideRequestDto {
    
    @NotBlank(message = "Pickup location is required")
    private String pickup;
    
    @NotBlank(message = "Destination is required")
    private String destination;
    
    @NotNull(message = "Vehicle type is required")
    private VehicleType vehicleType;
    
    @NotNull(message = "Ride type is required")
    private RideType rideType;
}