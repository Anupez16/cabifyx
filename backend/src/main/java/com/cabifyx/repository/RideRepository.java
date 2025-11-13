// ============================================
// File: RideRepository.java
// ============================================
package com.cabifyx.repository;

import com.cabifyx.entity.Ride;
import com.cabifyx.enums.RideStatus;
import com.cabifyx.enums.RideType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

/**
 * Repository for Ride entity operations
 */
@Repository
public interface RideRepository extends JpaRepository<Ride, UUID> {
    List<Ride> findByUserId(UUID userId);
    List<Ride> findByDriverId(UUID driverId);
    List<Ride> findByStatus(RideStatus status);
    List<Ride> findByRideType(RideType rideType);
    Long countByStatus(RideStatus status);
    
    @Query("SELECT SUM(r.fare) FROM Ride r WHERE r.status = 'COMPLETED'")
    Double calculateTotalRevenue();
}
