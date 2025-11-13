package com.cabifyx.dto;

import com.cabifyx.enums.VehicleType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

/**
 * Data Transfer Object for joining a shared ride bench
 * 
 * Used in: POST /share/join
 * 
 * When a user wants to share a ride:
 * 1. System searches for existing bench with same route
 * 2. If found, user joins that bench
 * 3. If not found, new bench is created
 * 4. Users in bench can chat and see each other
 * 5. When ready, users click "GO" to confirm
 * 6. When all confirm, shared ride is booked
 * 
 * Example JSON:
 * {
 *   "pickup": "Airport",
 *   "destination": "Downtown",
 *   "vehicleType": "CAR"
 * }
 */
@Data
public class JoinBenchRequestDto {
    
    @NotBlank(message = "Pickup location is required")
    private String pickup;
    
    @NotBlank(message = "Destination is required")
    private String destination;
    
    @NotNull(message = "Vehicle type is required")
    private VehicleType vehicleType;
}