// ============================================
// File: DriverStatus.java
// ============================================
package com.cabifyx.enums;

/**
 * Driver availability status
 */
public enum DriverStatus {
    AVAILABLE,  // Driver is free and can accept rides
    ON_RIDE,    // Driver is currently on a ride
    OFFLINE     // Driver is not available
}