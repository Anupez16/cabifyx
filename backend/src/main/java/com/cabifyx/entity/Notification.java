package com.cabifyx.entity;

import com.cabifyx.enums.NotificationType;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.util.UUID;

/**
 * Notification entity for user notifications
 * 
 * Stores all notifications sent to users including:
 * - Ride updates (driver assigned, ride started, completed)
 * - Payment confirmations
 * - System announcements
 * - Chat messages (if user is offline)
 * 
 * Attributes:
 * - id: Unique notification identifier
 * - userId: Recipient user
 * - message: Notification message text
 * - type: RIDE_UPDATE, SYSTEM, CHAT, or PAYMENT
 * - isRead: Whether user has read the notification
 * - createdAt: When notification was created
 */
@Entity
@Table(name = "notifications")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private UUID userId;

    @Column(nullable = false, length = 500)
    private String message;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private NotificationType type;

    @Column(nullable = false)
    private Boolean isRead = false;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    /**
     * Constructor for creating new notification
     */
    public Notification(UUID userId, String message, NotificationType type) {
        this.userId = userId;
        this.message = message;
        this.type = type;
    }

    /**
     * Mark notification as read
     */
    public void markAsRead() {
        this.isRead = true;
    }

    /**
     * Mark notification as unread
     */
    public void markAsUnread() {
        this.isRead = false;
    }
}