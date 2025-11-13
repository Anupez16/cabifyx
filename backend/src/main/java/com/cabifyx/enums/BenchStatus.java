// ============================================
// File: BenchStatus.java
// ============================================
package com.cabifyx.enums;

/**
 * Share bench status for shared rides
 */
public enum BenchStatus {
    WAITING,    // Waiting for users to join
    CONFIRMED,  // Users have confirmed, ready to book
    BOOKED      // Ride has been booked for this bench
}