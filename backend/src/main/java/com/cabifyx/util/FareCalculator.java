// ============================================
// File: FareCalculator.java
// ============================================
package com.cabifyx.util;

import com.cabifyx.enums.VehicleType;
import org.springframework.stereotype.Component;

/**
 * Utility class for calculating ride fares
 * 
 * Fare Formula:
 * Total Fare = Base Rate + (Distance × Per KM Rate)
 * 
 * Rates:
 * - CAR: Base ₹50 + ₹15/km
 * - AUTO: Base ₹30 + ₹10/km
 * - BIKE: Base ₹20 + ₹8/km
 * 
 * Examples:
 * - CAR for 10km: ₹50 + (10 × ₹15) = ₹200
 * - AUTO for 5km: ₹30 + (5 × ₹10) = ₹80
 * - BIKE for 15km: ₹20 + (15 × ₹8) = ₹140
 */
@Component
public class FareCalculator {

    /**
     * Calculate fare based on vehicle type and distance
     */
    public double calculateFare(VehicleType vehicleType, double distanceKm) {
        double baseRate = vehicleType.getBaseRate();
        double perKmRate = vehicleType.getPerKmRate();
        return baseRate + (distanceKm * perKmRate);
    }

    /**
     * Calculate proportional fare for shared rides
     * User pays based on their portion of total distance
     * 
     * Example:
     * - Total fare: ₹300
     * - Total distance: 15km
     * - User A distance: 10km
     * - User A fare: (10/15) × 300 = ₹200
     * - User B distance: 5km
     * - User B fare: (5/15) × 300 = ₹100
     */
    public double calculateSharedFare(double totalFare, double userDistanceKm, double totalDistanceKm) {
        if (totalDistanceKm == 0) {
            return totalFare / 2; // Split equally if distance unknown
        }
        return (userDistanceKm / totalDistanceKm) * totalFare;
    }

    /**
     * Calculate split fare equally among users
     * Used when all users travel the same distance
     * 
     * Example:
     * - Total fare: ₹300
     * - 3 users
     * - Each pays: ₹100
     */
    public double calculateEqualSplit(double totalFare, int numberOfUsers) {
        if (numberOfUsers <= 0) {
            return totalFare;
        }
        return totalFare / numberOfUsers;
    }

    /**
     * Apply discount (if any promotional offers)
     */
    public double applyDiscount(double fare, double discountPercent) {
        if (discountPercent < 0 || discountPercent > 100) {
            return fare;
        }
        return fare - (fare * discountPercent / 100);
    }

    /**
     * Calculate estimated fare range (min-max based on traffic)
     */
    public double[] calculateFareRange(VehicleType vehicleType, double distanceKm) {
        double baseFare = calculateFare(vehicleType, distanceKm);
        double minFare = baseFare * 0.9; // -10% in good traffic
        double maxFare = baseFare * 1.3; // +30% in heavy traffic
        return new double[]{minFare, maxFare};
    }
}