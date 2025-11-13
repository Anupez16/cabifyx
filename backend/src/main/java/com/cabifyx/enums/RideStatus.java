// ============================================
// File: RideStatus.java
// ============================================
package com.cabifyx.enums;

/**
 * Ride lifecycle status
 */
public enum RideStatus {
    WAITING,      // Waiting for driver assignment
    ASSIGNED,     // Driver has been assigned
    IN_PROGRESS,  // Ride has started
    COMPLETED,    // Ride completed successfully
    CANCELLED     // Ride was cancelled
}