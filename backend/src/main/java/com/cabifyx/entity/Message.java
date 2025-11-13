package com.cabifyx.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.util.UUID;

/**
 * Message entity for chat messages in shared ride benches
 * 
 * Enables real-time communication between users waiting in the same bench
 * Messages are persisted to database and broadcast via WebSocket
 * 
 * Attributes:
 * - id: Unique message identifier
 * - benchId: Which bench this message belongs to
 * - senderId: User who sent the message
 * - senderName: Sender's name (denormalized for performance)
 * - content: Message text
 * - timestamp: When message was sent
 */
@Entity
@Table(name = "messages")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Message {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private UUID benchId;

    @Column(nullable = false)
    private UUID senderId;

    @Column(nullable = false, length = 1000)
    private String content;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private Instant timestamp;

    @Column
    private String senderName; // Denormalized for quick display

    /**
     * Constructor for creating new messages
     */
    public Message(UUID benchId, UUID senderId, String content, String senderName) {
        this.benchId = benchId;
        this.senderId = senderId;
        this.content = content;
        this.senderName = senderName;
    }
}