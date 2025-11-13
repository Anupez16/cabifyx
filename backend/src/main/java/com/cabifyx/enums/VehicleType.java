// ============================================
// File: VehicleType.java
// ============================================
package com.cabifyx.enums;

/**
 * Vehicle types with base rates and per-km rates
 */
public enum VehicleType {
    CAR(50.0, 15.0),    // Base: ₹50, Per km: ₹15
    AUTO(30.0, 10.0),   // Base: ₹30, Per km: ₹10
    BIKE(20.0, 8.0);    // Base: ₹20, Per km: ₹8
    
    private final double baseRate;
    private final double perKmRate;
    
    VehicleType(double baseRate, double perKmRate) {
        this.baseRate = baseRate;
        this.perKmRate = perKmRate;
    }
    
    public double getBaseRate() {
        return baseRate;
    }
    
    public double getPerKmRate() {
        return perKmRate;
    }
}