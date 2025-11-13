package com.cabifyx.controller;

import com.cabifyx.dto.ApiResponseDto;
import com.cabifyx.dto.ChatMessageDto;
import com.cabifyx.service.ChatService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * Chat Controller
 * Handles real-time messaging in shared ride benches
 * 
 * WebSocket Endpoints:
 * - /app/chat/send - Send message to bench (via WebSocket)
 * 
 * REST Endpoints:
 * - GET /chat/history/{benchId} - Get chat history for bench
 * 
 * WebSocket Flow:
 * 1. Frontend connects to: ws://localhost:8080/api/ws
 * 2. Frontend subscribes to: /topic/bench/{benchId}
 * 3. User sends message to: /app/chat/send
 * 4. Backend broadcasts to all subscribers on: /topic/bench/{benchId}
 * 
 * Message Format:
 * {
 *   "benchId": "uuid",
 *   "senderId": "uuid",
 *   "senderName": "John Doe",
 *   "content": "Hey! I'm ready",
 *   "timestamp": "2025-01-15T10:30:00Z"
 * }
 */
@Controller
@Tag(name = "Chat", description = "Real-time chat for shared ride benches")
public class ChatController {

    private static final Logger logger = LoggerFactory.getLogger(ChatController.class);

    @Autowired
    private ChatService chatService;

    /**
     * Send chat message (WebSocket)
     * 
     * WebSocket destination: /app/chat/send
     * 
     * Message payload:
     * {
     *   "benchId": "uuid",
     *   "senderId": "uuid",
     *   "content": "Hello everyone!"
     * }
     * 
     * This method:
     * 1. Receives message from WebSocket client
     * 2. Persists to database
     * 3. Broadcasts to all users in bench via /topic/bench/{benchId}
     */
    @MessageMapping("/chat/send")
    public void sendMessage(@Payload ChatMessageDto messageDto) {
        logger.info("WebSocket message received from user: {} for bench: {}", 
                messageDto.getSenderId(), messageDto.getBenchId());

        try {
            // Send message (persists and broadcasts)
            chatService.sendMessage(
                    messageDto.getBenchId(),
                    messageDto.getSenderId(),
                    messageDto.getContent()
            );

            logger.info("Message sent successfully to bench: {}", messageDto.getBenchId());

        } catch (Exception e) {
            logger.error("Error sending message: {}", e.getMessage(), e);
        }
    }

    /**
     * Get chat history for a bench (REST endpoint)
     * 
     * GET /chat/history/{benchId}
     * Header: Authorization: Bearer {token}
     * 
     * Returns all previous messages in the bench
     * Used when user joins bench to see past conversation
     */
    @GetMapping("/chat/history/{benchId}")
    @ResponseBody
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Get chat history", description = "Get all messages for a specific bench")
    public ResponseEntity<ApiResponseDto<List<ChatMessageDto>>> getChatHistory(
            @PathVariable UUID benchId) {
        
        logger.info("Fetching chat history for bench: {}", benchId);

        List<ChatMessageDto> messages = chatService.getBenchMessages(benchId);

        return ResponseEntity.ok(ApiResponseDto.success(
                String.format("Found %d messages", messages.size()), 
                messages));
    }

    /**
     * Get message count for bench
     * 
     * GET /chat/count/{benchId}
     * Header: Authorization: Bearer {token}
     */
    @GetMapping("/chat/count/{benchId}")
    @ResponseBody
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Get message count", description = "Get total number of messages in bench")
    public ResponseEntity<ApiResponseDto<Long>> getMessageCount(
            @PathVariable UUID benchId) {
        
        logger.info("Fetching message count for bench: {}", benchId);

        Long count = chatService.getMessageCount(benchId);

        return ResponseEntity.ok(ApiResponseDto.success(
                String.format("Bench has %d messages", count), 
                count));
    }
}