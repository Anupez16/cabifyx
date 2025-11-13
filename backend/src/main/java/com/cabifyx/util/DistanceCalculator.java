// ============================================
// File: DistanceCalculator.java
// ============================================
package com.cabifyx.util;

import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;

/**
 * Mock distance calculator using predefined routes
 * 
 * In production, integrate with:
 * - Google Maps Distance Matrix API
 * - Mapbox Directions API
 * - OpenStreetMap routing services
 * 
 * For now, uses mock data for common routes
 */
@Component
public class DistanceCalculator {

    private static final Map<String, Double> MOCK_DISTANCES = new HashMap<>();

    static {
        // Mock distance data (in km) for common routes
        MOCK_DISTANCES.put("Airport-Downtown", 15.0);
        MOCK_DISTANCES.put("Downtown-Airport", 15.0);
        MOCK_DISTANCES.put("Airport-Railway Station", 12.0);
        MOCK_DISTANCES.put("Railway Station-Airport", 12.0);
        MOCK_DISTANCES.put("Downtown-Railway Station", 8.0);
        MOCK_DISTANCES.put("Railway Station-Downtown", 8.0);
        MOCK_DISTANCES.put("Mall-Airport", 18.0);
        MOCK_DISTANCES.put("Airport-Mall", 18.0);
        MOCK_DISTANCES.put("Mall-Downtown", 10.0);
        MOCK_DISTANCES.put("Downtown-Mall", 10.0);
        MOCK_DISTANCES.put("University-Downtown", 6.0);
        MOCK_DISTANCES.put("Downtown-University", 6.0);
        MOCK_DISTANCES.put("Hospital-Railway Station", 5.0);
        MOCK_DISTANCES.put("Railway Station-Hospital", 5.0);
        MOCK_DISTANCES.put("Tech Park-Mall", 14.0);
        MOCK_DISTANCES.put("Mall-Tech Park", 14.0);
        MOCK_DISTANCES.put("Beach-Downtown", 20.0);
        MOCK_DISTANCES.put("Downtown-Beach", 20.0);
    }

    /**
     * Calculate distance between two locations
     */
    public double calculateDistance(String pickup, String destination) {
        String key = pickup + "-" + destination;
        return MOCK_DISTANCES.getOrDefault(key, calculateDefaultDistance(pickup, destination));
    }

    /**
     * Default distance calculation using simple heuristic
     * Used when route is not in mock data
     */
    private double calculateDefaultDistance(String pickup, String destination) {
        // Simple hash-based distance for unknown routes
        int hash = (pickup + destination).hashCode();
        return 5.0 + (Math.abs(hash) % 20); // Returns 5-25 km range
    }

    /**
     * Calculate distance using lat/long coordinates
     * Haversine formula for calculating distance between two GPS points
     * 
     * Formula calculates "as the crow flies" distance
     * Real road distance is typically 1.3x to 1.5x this value
     */
    public double calculateDistance(double lat1, double lon1, double lat2, double lon2) {
        final int EARTH_RADIUS_KM = 6371;

        double latDistance = Math.toRadians(lat2 - lat1);
        double lonDistance = Math.toRadians(lon2 - lon1);
        
        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);
        
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        
        double distance = EARTH_RADIUS_KM * c;
        
        // Apply road distance multiplier (roads aren't straight lines)
        return distance * 1.4;
    }

    /**
     * Get all available mock routes
     */
    public Map<String, Double> getAllMockRoutes() {
        return new HashMap<>(MOCK_DISTANCES);
    }
}