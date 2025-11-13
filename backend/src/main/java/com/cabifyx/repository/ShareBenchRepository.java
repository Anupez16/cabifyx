// ============================================
// File: ShareBenchRepository.java
// ============================================
package com.cabifyx.repository;

import com.cabifyx.entity.ShareBench;
import com.cabifyx.enums.BenchStatus;
import com.cabifyx.enums.VehicleType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

/**
 * Repository for ShareBench entity operations
 */
@Repository
public interface ShareBenchRepository extends JpaRepository<ShareBench, UUID> {
    List<ShareBench> findByStatus(BenchStatus status);
    
    @Query("SELECT sb FROM ShareBench sb WHERE sb.pickup = :pickup " +
           "AND sb.destination = :destination AND sb.vehicleType = :vehicleType " +
           "AND sb.status = 'WAITING'")
    List<ShareBench> findMatchingBenches(
        @Param("pickup") String pickup,
        @Param("destination") String destination,
        @Param("vehicleType") VehicleType vehicleType
    );
}