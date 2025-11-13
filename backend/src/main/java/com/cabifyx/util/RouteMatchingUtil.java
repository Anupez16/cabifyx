// ============================================
// File: RouteMatchingUtil.java
// ============================================
package com.cabifyx.util;

import org.springframework.stereotype.Component;

/**
 * Utility for matching similar routes for shared rides
 * 
 * Helps determine if two users can share a ride based on:
 * - Same pickup location
 * - Same destination
 * - Overlapping routes
 * - Route similarity score
 */
@Component
public class RouteMatchingUtil {

    /**
     * Check if two routes are similar enough for sharing
     * 
     * Routes match if:
     * - Exact same pickup and destination
     * - Same pickup (can drop at different points along the way)
     * - Same destination (can pickup at different points)
     */
    public boolean areRoutesSimilar(String pickup1, String destination1, 
                                     String pickup2, String destination2) {
        // Exact match
        if (pickup1.equalsIgnoreCase(pickup2) && destination1.equalsIgnoreCase(destination2)) {
            return true;
        }

        // Check if routes are overlapping
        boolean samePickup = areLocationsSimilar(pickup1, pickup2);
        boolean sameDestination = areLocationsSimilar(destination1, destination2);

        // Users can share if they have same pickup OR same destination
        return samePickup || sameDestination;
    }

    /**
     * Calculate route similarity score (0-100)
     * 
     * Score breakdown:
     * - 50 points: Same pickup location
     * - 50 points: Same destination location
     * - 100: Perfect match
     * - 50: Either pickup or destination matches
     * - 0: No match
     */
    public int calculateRouteSimilarity(String pickup1, String destination1,
                                         String pickup2, String destination2) {
        int score = 0;

        if (areLocationsSimilar(pickup1, pickup2)) {
            score += 50;
        }

        if (areLocationsSimilar(destination1, destination2)) {
            score += 50;
        }

        return score;
    }

    /**
     * Check if two location strings are similar (fuzzy matching)
     * 
     * Handles variations like:
     * - "Airport" vs "International Airport"
     * - "Downtown" vs "City Center Downtown"
     * - Case differences
     * - Extra whitespace
     */
    public boolean areLocationsSimilar(String loc1, String loc2) {
        if (loc1 == null || loc2 == null) {
            return false;
        }

        // Normalize: lowercase and trim
        loc1 = loc1.toLowerCase().trim();
        loc2 = loc2.toLowerCase().trim();

        // Exact match
        if (loc1.equals(loc2)) {
            return true;
        }

        // Contains check (for partial matches)
        return loc1.contains(loc2) || loc2.contains(loc1);
    }

    /**
     * Get recommended vehicle type for shared ride based on user count
     */
    public String getRecommendedVehicleForSharing(int userCount) {
        if (userCount <= 2) {
            return "AUTO or CAR";
        } else if (userCount <= 4) {
            return "CAR";
        } else {
            return "Multiple vehicles needed";
        }
    }
}