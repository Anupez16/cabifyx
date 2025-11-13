// ============================================
// File: DriverRepository.java
// ============================================
package com.cabifyx.repository;

import com.cabifyx.entity.Driver;
import com.cabifyx.enums.DriverStatus;
import com.cabifyx.enums.VehicleType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

/**
 * Repository for Driver entity operations
 */
@Repository
public interface DriverRepository extends JpaRepository<Driver, UUID> {
    List<Driver> findByStatus(DriverStatus status);
    List<Driver> findByStatusAndVehicleType(DriverStatus status, VehicleType vehicleType);
    Long countByStatus(DriverStatus status);
}