// ============================================
// File: NotificationType.java
// ============================================
package com.cabifyx.enums;

/**
 * Types of notifications sent to users
 */
public enum NotificationType {
    RIDE_UPDATE,  // Ride status updates (driver assigned, ride started, etc.)
    SYSTEM,       // System-wide notifications
    CHAT,         // Chat messages in shared rides
    PAYMENT       // Payment-related notifications
}