package com.cabifyx.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

/**
 * Data Transfer Object for chat messages in shared ride benches
 * 
 * Used for WebSocket communication between users in same bench
 * 
 * WebSocket Flow:
 * 1. User connects to: ws://localhost:8080/api/ws
 * 2. User subscribes to: /topic/bench/{benchId}
 * 3. User sends message to: /app/chat/send
 * 4. Server broadcasts to all users in that bench
 * 
 * Example JSON (sent by user):
 * {
 *   "benchId": "123e4567-e89b-12d3-a456-426614174000",
 *   "senderId": "987e6543-e21b-98d7-a654-321987654000",
 *   "content": "Hey! I'm ready to go"
 * }
 * 
 * Example JSON (received from server):
 * {
 *   "benchId": "123e4567-e89b-12d3-a456-426614174000",
 *   "senderId": "987e6543-e21b-98d7-a654-321987654000",
 *   "senderName": "John Doe",
 *   "content": "Hey! I'm ready to go",
 *   "timestamp": "2025-01-15T10:30:45.123Z"
 * }
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ChatMessageDto {
    
    private UUID benchId;
    private UUID senderId;
    private String senderName;
    private String content;
    private Instant timestamp;
}