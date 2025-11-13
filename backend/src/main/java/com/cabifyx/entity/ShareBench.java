package com.cabifyx.entity;

import com.cabifyx.enums.BenchStatus;
import com.cabifyx.enums.VehicleType;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * ShareBench entity representing a "waiting room" for shared rides
 * 
 * Users with similar routes join the same bench, chat with each other,
 * and confirm when ready to book a shared ride together.
 * 
 * Lifecycle: WAITING → CONFIRMED → BOOKED
 * 
 * Attributes:
 * - id: Unique bench identifier
 * - pickup: Common pickup location
 * - destination: Common destination
 * - users: List of user IDs who joined this bench
 * - confirmedUsers: List of users who confirmed "GO"
 * - vehicleType: Preferred vehicle type for this bench
 * - status: Current bench status
 * - createdAt: When bench was created
 */
@Entity
@Table(name = "share_benches")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ShareBench {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String pickup;

    @Column(nullable = false)
    private String destination;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "bench_users", joinColumns = @JoinColumn(name = "bench_id"))
    @Column(name = "user_id")
    private List<UUID> users = new ArrayList<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "bench_confirmations", joinColumns = @JoinColumn(name = "bench_id"))
    @Column(name = "confirmed_user_id")
    private List<UUID> confirmedUsers = new ArrayList<>();

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private VehicleType vehicleType;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private BenchStatus status = BenchStatus.WAITING;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    /**
     * Add user to bench
     */
    public void addUser(UUID userId) {
        if (!users.contains(userId)) {
            users.add(userId);
        }
    }

    /**
     * Remove user from bench
     */
    public void removeUser(UUID userId) {
        users.remove(userId);
        confirmedUsers.remove(userId);
    }

    /**
     * User confirms they want to proceed with shared ride
     */
    public void confirmUser(UUID userId) {
        if (users.contains(userId) && !confirmedUsers.contains(userId)) {
            confirmedUsers.add(userId);
        }
    }

    /**
     * Check if all users have confirmed
     */
    public boolean allUsersConfirmed() {
        return !users.isEmpty() && users.size() == confirmedUsers.size();
    }

    /**
     * Mark bench as confirmed (all users ready)
     */
    public void markConfirmed() {
        this.status = BenchStatus.CONFIRMED;
    }

    /**
     * Mark bench as booked (ride created)
     */
    public void markBooked() {
        this.status = BenchStatus.BOOKED;
    }

    /**
     * Get number of users waiting in bench
     */
    public int getUserCount() {
        return users.size();
    }

    /**
     * Get number of users who confirmed
     */
    public int getConfirmedCount() {
        return confirmedUsers.size();
    }

    /**
     * Check if user is in this bench
     */
    public boolean hasUser(UUID userId) {
        return users.contains(userId);
    }

    /**
     * Check if user has confirmed
     */
    public boolean hasUserConfirmed(UUID userId) {
        return confirmedUsers.contains(userId);
    }
}