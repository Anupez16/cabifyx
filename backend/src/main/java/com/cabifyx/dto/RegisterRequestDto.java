package com.cabifyx.dto;

import com.cabifyx.enums.UserRole;
import com.cabifyx.enums.VehicleType;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

/**
 * Data Transfer Object for user registration requests
 * 
 * Used in: POST /auth/register
 * 
 * Supports registration for:
 * - Regular users (USER role)
 * - Drivers (DRIVER role - requires vehicle details)
 * - Admins (ADMIN role)
 * 
 * Example JSON for User:
 * {
 *   "name": "John Doe",
 *   "email": "john@example.com",
 *   "password": "password123",
 *   "role": "USER"
 * }
 * 
 * Example JSON for Driver:
 * {
 *   "name": "Jane Driver",
 *   "email": "jane@example.com",
 *   "password": "password123",
 *   "role": "DRIVER",
 *   "vehicleType": "CAR",
 *   "vehicleNumber": "DL-01-AB-1234",
 *   "currentLocation": "Downtown"
 * }
 */
@Data
public class RegisterRequestDto {
    
    @NotBlank(message = "Name is required")
    private String name;
    
    @NotBlank(message = "Email is required")
    @Email(message = "Email should be valid")
    private String email;
    
    @NotBlank(message = "Password is required")
    private String password;
    
    private UserRole role = UserRole.USER;
    
    // Driver-specific fields (required only if role = DRIVER)
    private VehicleType vehicleType;
    private String vehicleNumber;
    private String currentLocation;
}