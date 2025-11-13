package com.cabifyx.service;

import com.cabifyx.dto.RideRequestDto;
import com.cabifyx.entity.Driver;
import com.cabifyx.entity.Payment;
import com.cabifyx.entity.Ride;
import com.cabifyx.enums.DriverStatus;
import com.cabifyx.enums.PaymentStatus;
import com.cabifyx.enums.RideStatus;
import com.cabifyx.enums.RideType;
import com.cabifyx.enums.VehicleType;
import com.cabifyx.exception.ResourceNotFoundException;
import com.cabifyx.repository.RideRepository;
import com.cabifyx.util.DistanceCalculator;
import com.cabifyx.util.FareCalculator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

/**
 * Unit tests for RideService
 * 
 * Tests cover:
 * - Ride booking
 * - Ride status transitions
 * - Driver assignment
 * - Ride completion
 * - Ride cancellation
 * - Error scenarios
 */
@ExtendWith(MockitoExtension.class)
class RideServiceTest {

    @Mock
    private RideRepository rideRepository;

    @Mock
    private DriverService driverService;

    @Mock
    private PaymentService paymentService;

    @Mock
    private NotificationService notificationService;

    @Mock
    private DistanceCalculator distanceCalculator;

    @Mock
    private FareCalculator fareCalculator;

    @InjectMocks
    private RideService rideService;

    private UUID userId;
    private UUID rideId;
    private UUID driverId;
    private RideRequestDto rideRequest;
    private Ride ride;
    private Driver driver;
    private Payment payment;

    @BeforeEach
    void setUp() {
        userId = UUID.randomUUID();
        rideId = UUID.randomUUID();
        driverId = UUID.randomUUID();

        // Setup ride request
        rideRequest = new RideRequestDto();
        rideRequest.setPickup("Airport");
        rideRequest.setDestination("Downtown");
        rideRequest.setVehicleType(VehicleType.CAR);
        rideRequest.setRideType(RideType.HAIL);

        // Setup ride entity
        ride = new Ride();
        ride.setId(rideId);
        ride.setUserId(userId);
        ride.setPickup("Airport");
        ride.setDestination("Downtown");
        ride.setVehicleType(VehicleType.CAR);
        ride.setRideType(RideType.HAIL);
        ride.setDistanceKm(15.0);
        ride.setFare(275.0);
        ride.setStatus(RideStatus.WAITING);

        // Setup driver
        driver = new Driver();
        driver.setId(driverId);
        driver.setName("Test Driver");
        driver.setVehicleType(VehicleType.CAR);
        driver.setVehicleNumber("DL-01-AB-1234");
        driver.setStatus(DriverStatus.AVAILABLE);

        // FIXED: Setup payment object for mocking processPayment return
        payment = new Payment();
        payment.setId(UUID.randomUUID());
        payment.setRideId(rideId);
        payment.setUserId(userId);
        payment.setAmount(275.0);
        payment.setStatus(PaymentStatus.SUCCESS);
    }

    @Test
    void testBookRide_Success() {
        // Arrange
        when(distanceCalculator.calculateDistance(eq("Airport"), eq("Downtown")))
                .thenReturn(15.0);
        when(fareCalculator.calculateFare(eq(VehicleType.CAR), eq(15.0)))
                .thenReturn(275.0);
        when(rideRepository.save(any(Ride.class))).thenReturn(ride);

        // Act
        Ride result = rideService.bookRide(userId, rideRequest);

        // Assert
        assertNotNull(result);
        assertEquals(userId, result.getUserId());
        assertEquals("Airport", result.getPickup());
        assertEquals("Downtown", result.getDestination());
        assertEquals(15.0, result.getDistanceKm());
        assertEquals(275.0, result.getFare());
        assertEquals(RideStatus.WAITING, result.getStatus());

        // Verify interactions
        verify(distanceCalculator, times(1)).calculateDistance("Airport", "Downtown");
        verify(fareCalculator, times(1)).calculateFare(VehicleType.CAR, 15.0);
        verify(rideRepository, times(1)).save(any(Ride.class));
        verify(notificationService, times(1)).sendNotification(any(), any(), any());
    }

    @Test
    void testStartRide_Success() {
        // Arrange
        ride.setDriverId(driverId);
        ride.setStatus(RideStatus.ASSIGNED);
        when(rideRepository.findById(rideId)).thenReturn(Optional.of(ride));
        when(rideRepository.save(any(Ride.class))).thenReturn(ride);

        // Act
        Ride result = rideService.startRide(rideId);

        // Assert
        assertNotNull(result);
        assertEquals(RideStatus.IN_PROGRESS, result.getStatus());
        assertNotNull(result.getStartedAt());

        verify(rideRepository, times(1)).findById(rideId);
        verify(rideRepository, times(1)).save(any(Ride.class));
        verify(notificationService, times(1)).sendNotification(any(), any(), any());
    }

    @Test
    void testStartRide_InvalidStatus_ThrowsException() {
        // Arrange
        ride.setStatus(RideStatus.WAITING);
        when(rideRepository.findById(rideId)).thenReturn(Optional.of(ride));

        // Act & Assert
        IllegalStateException exception = assertThrows(
                IllegalStateException.class,
                () -> rideService.startRide(rideId)
        );

        assertTrue(exception.getMessage().contains("cannot be started"));
        verify(rideRepository, never()).save(any(Ride.class));
    }

    @Test
    void testCompleteRide_Success() {
        // Arrange
        ride.setDriverId(driverId);
        ride.setStatus(RideStatus.IN_PROGRESS);
        when(rideRepository.findById(rideId)).thenReturn(Optional.of(ride));
        when(rideRepository.save(any(Ride.class))).thenReturn(ride);
        
        // FIXED: processPayment returns Payment object, not void
        // Use when().thenReturn() instead of doNothing()
        when(paymentService.processPayment(any(Ride.class))).thenReturn(payment);
        doNothing().when(driverService).markDriverAvailable(driverId);

        // Act
        Ride result = rideService.completeRide(rideId);

        // Assert
        assertNotNull(result);
        assertEquals(RideStatus.COMPLETED, result.getStatus());
        assertNotNull(result.getCompletedAt());

        verify(rideRepository, times(1)).findById(rideId);
        verify(rideRepository, times(1)).save(any(Ride.class));
        verify(paymentService, times(1)).processPayment(ride);
        verify(driverService, times(1)).markDriverAvailable(driverId);
        verify(notificationService, times(1)).sendNotification(any(), any(), any());
    }

    @Test
    void testCompleteRide_InvalidStatus_ThrowsException() {
        // Arrange
        ride.setStatus(RideStatus.ASSIGNED);
        when(rideRepository.findById(rideId)).thenReturn(Optional.of(ride));

        // Act & Assert
        IllegalStateException exception = assertThrows(
                IllegalStateException.class,
                () -> rideService.completeRide(rideId)
        );

        assertTrue(exception.getMessage().contains("cannot be completed"));
        verify(paymentService, never()).processPayment(any());
    }

    @Test
    void testCancelRide_Success() {
        // Arrange
        ride.setDriverId(driverId);
        ride.setStatus(RideStatus.ASSIGNED);
        when(rideRepository.findById(rideId)).thenReturn(Optional.of(ride));
        when(rideRepository.save(any(Ride.class))).thenReturn(ride);
        doNothing().when(driverService).markDriverAvailable(driverId);

        // Act
        Ride result = rideService.cancelRide(rideId);

        // Assert
        assertNotNull(result);
        assertEquals(RideStatus.CANCELLED, result.getStatus());

        verify(rideRepository, times(1)).findById(rideId);
        verify(rideRepository, times(1)).save(any(Ride.class));
        verify(driverService, times(1)).markDriverAvailable(driverId);
        verify(notificationService, times(1)).sendNotification(any(), any(), any());
    }

    @Test
    void testCancelRide_CompletedRide_ThrowsException() {
        // Arrange
        ride.setStatus(RideStatus.COMPLETED);
        when(rideRepository.findById(rideId)).thenReturn(Optional.of(ride));

        // Act & Assert
        IllegalStateException exception = assertThrows(
                IllegalStateException.class,
                () -> rideService.cancelRide(rideId)
        );

        assertTrue(exception.getMessage().contains("Cannot cancel a completed ride"));
        verify(rideRepository, never()).save(any(Ride.class));
    }

    @Test
    void testGetRideById_Success() {
        // Arrange
        when(rideRepository.findById(rideId)).thenReturn(Optional.of(ride));

        // Act
        Ride result = rideService.getRideById(rideId);

        // Assert
        assertNotNull(result);
        assertEquals(rideId, result.getId());
        verify(rideRepository, times(1)).findById(rideId);
    }

    @Test
    void testGetRideById_NotFound_ThrowsException() {
        // Arrange
        when(rideRepository.findById(rideId)).thenReturn(Optional.empty());

        // Act & Assert
        ResourceNotFoundException exception = assertThrows(
                ResourceNotFoundException.class,
                () -> rideService.getRideById(rideId)
        );

        assertTrue(exception.getMessage().contains("Ride not found"));
    }

    @Test
    void testGetRidesByUser() {
        // Arrange
        List<Ride> rides = Arrays.asList(ride);
        when(rideRepository.findByUserId(userId)).thenReturn(rides);

        // Act
        List<Ride> result = rideService.getRidesByUser(userId);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals(userId, result.get(0).getUserId());
        verify(rideRepository, times(1)).findByUserId(userId);
    }

    @Test
    void testGetRidesByStatus() {
        // Arrange
        List<Ride> rides = Arrays.asList(ride);
        when(rideRepository.findByStatus(RideStatus.WAITING)).thenReturn(rides);

        // Act
        List<Ride> result = rideService.getRidesByStatus(RideStatus.WAITING);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals(RideStatus.WAITING, result.get(0).getStatus());
        verify(rideRepository, times(1)).findByStatus(RideStatus.WAITING);
    }
}