package com.cabifyx.service;

import com.cabifyx.entity.Notification;
import com.cabifyx.enums.NotificationType;
import com.cabifyx.exception.ResourceNotFoundException;
import com.cabifyx.repository.NotificationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

/**
 * Notification service for managing user notifications
 * 
 * Features:
 * - Send notifications to users
 * - Track read/unread status
 * - Get notification history
 * - Mark notifications as read
 * - Different notification types (RIDE_UPDATE, PAYMENT, CHAT, SYSTEM)
 * 
 * Notification Types:
 * - RIDE_UPDATE: Driver assigned, ride started, completed, etc.
 * - PAYMENT: Payment success, failure, refund
 * - CHAT: New messages in bench
 * - SYSTEM: Platform announcements, maintenance
 */
@Service
public class NotificationService {

    private static final Logger logger = LoggerFactory.getLogger(NotificationService.class);

    @Autowired
    private NotificationRepository notificationRepository;

    /**
     * Send notification to user
     * 
     * Creates a new notification and saves to database
     * In production, this can also trigger:
     * - Push notifications (Firebase Cloud Messaging)
     * - SMS notifications
     * - Email notifications
     * - WebSocket real-time updates
     */
    public Notification sendNotification(UUID userId, String message, NotificationType type) {
        logger.info("Sending {} notification to user: {}", type, userId);

        Notification notification = new Notification(userId, message, type);
        notification = notificationRepository.save(notification);

        logger.info("Notification sent successfully: {}", notification.getId());

        return notification;
    }

    /**
     * Get all notifications for a user (newest first)
     */
    public List<Notification> getUserNotifications(UUID userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    /**
     * Get unread notifications for a user
     */
    public List<Notification> getUnreadNotifications(UUID userId) {
        return notificationRepository.findByUserIdAndIsReadFalseOrderByCreatedAtDesc(userId);
    }

    /**
     * Get unread notification count
     */
    public Long getUnreadCount(UUID userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }

    /**
     * Mark notification as read
     */
    @Transactional
    public Notification markAsRead(UUID notificationId) {
        logger.info("Marking notification as read: {}", notificationId);

        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found with id: " + notificationId));

        notification.markAsRead();
        notification = notificationRepository.save(notification);

        logger.info("Notification marked as read: {}", notificationId);

        return notification;
    }

    /**
     * Mark all notifications as read for a user
     */
    @Transactional
    public void markAllAsRead(UUID userId) {
        logger.info("Marking all notifications as read for user: {}", userId);

        List<Notification> unreadNotifications = getUnreadNotifications(userId);
        
        for (Notification notification : unreadNotifications) {
            notification.markAsRead();
        }
        
        notificationRepository.saveAll(unreadNotifications);

        logger.info("Marked {} notifications as read for user: {}", unreadNotifications.size(), userId);
    }

    /**
     * Delete notification
     */
    @Transactional
    public void deleteNotification(UUID notificationId) {
        logger.info("Deleting notification: {}", notificationId);

        if (!notificationRepository.existsById(notificationId)) {
            throw new ResourceNotFoundException("Notification not found with id: " + notificationId);
        }

        notificationRepository.deleteById(notificationId);

        logger.info("Notification deleted: {}", notificationId);
    }

    /**
     * Delete all notifications for a user
     */
    @Transactional
    public void deleteAllUserNotifications(UUID userId) {
        logger.info("Deleting all notifications for user: {}", userId);

        List<Notification> notifications = getUserNotifications(userId);
        notificationRepository.deleteAll(notifications);

        logger.info("Deleted {} notifications for user: {}", notifications.size(), userId);
    }

    /**
     * Send bulk notifications to multiple users
     */
    @Transactional
    public void sendBulkNotification(List<UUID> userIds, String message, NotificationType type) {
        logger.info("Sending bulk {} notification to {} users", type, userIds.size());

        for (UUID userId : userIds) {
            sendNotification(userId, message, type);
        }

        logger.info("Bulk notification sent to {} users", userIds.size());
    }

    /**
     * Send system-wide notification to all users
     */
    @Transactional
    public void sendSystemWideNotification(String message) {
        logger.info("Sending system-wide notification");

        // In production, you would:
        // 1. Get all user IDs from UserRepository
        // 2. Send notification to each user
        // 3. Or use a more efficient bulk insert

        logger.info("System-wide notification: {}", message);
    }

    /**
     * Get notification by ID
     */
    public Notification getNotificationById(UUID notificationId) {
        return notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found with id: " + notificationId));
    }
}