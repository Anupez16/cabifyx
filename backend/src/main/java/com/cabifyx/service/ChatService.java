package com.cabifyx.service;

import com.cabifyx.dto.ChatMessageDto;
import com.cabifyx.entity.Message;
import com.cabifyx.entity.User;
import com.cabifyx.repository.MessageRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Chat service for managing real-time messaging in shared ride benches
 * 
 * Features:
 * - Send messages to bench (real-time via WebSocket)
 * - Persist messages to database
 * - Retrieve chat history
 * - Broadcast messages to all users in bench
 * 
 * WebSocket Flow:
 * 1. User connects to ws://localhost:8080/api/ws
 * 2. User subscribes to /topic/bench/{benchId}
 * 3. User sends message via /app/chat/send
 * 4. Backend persists message to database
 * 5. Backend broadcasts to /topic/bench/{benchId}
 * 6. All subscribed users receive message instantly
 */
@Service
public class ChatService {

    private static final Logger logger = LoggerFactory.getLogger(ChatService.class);

    @Autowired
    private MessageRepository messageRepository;

    @Autowired
    private UserService userService;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    /**
     * Send a chat message to bench
     * 
     * Steps:
     * 1. Get sender details
     * 2. Create and persist message
     * 3. Create DTO for broadcasting
     * 4. Broadcast to all users via WebSocket
     */
    public ChatMessageDto sendMessage(UUID benchId, UUID senderId, String content) {
        logger.info("Sending message to bench: {} from user: {}", benchId, senderId);

        // Get sender details
        User sender = userService.getUserById(senderId);

        // Create and save message
        Message message = new Message(benchId, senderId, content, sender.getName());
        message = messageRepository.save(message);

        // Create DTO for broadcasting
        ChatMessageDto messageDto = new ChatMessageDto(
                benchId,
                senderId,
                sender.getName(),
                content,
                message.getTimestamp()
        );

        // Broadcast to all users in bench via WebSocket
        String destination = "/topic/bench/" + benchId;
        messagingTemplate.convertAndSend(destination, messageDto);

        logger.info("Message sent and broadcasted to: {}", destination);

        return messageDto;
    }

    /**
     * Get all messages for a bench (chat history)
     * Used when user joins bench to see previous messages
     */
    public List<ChatMessageDto> getBenchMessages(UUID benchId) {
        logger.info("Fetching messages for bench: {}", benchId);

        List<Message> messages = messageRepository.findByBenchIdOrderByTimestampAsc(benchId);

        // Convert to DTOs
        return messages.stream()
                .map(msg -> new ChatMessageDto(
                        msg.getBenchId(),
                        msg.getSenderId(),
                        msg.getSenderName(),
                        msg.getContent(),
                        msg.getTimestamp()
                ))
                .collect(Collectors.toList());
    }

    /**
     * Get message count for a bench
     */
    public Long getMessageCount(UUID benchId) {
        return messageRepository.countByBenchId(benchId);
    }

    /**
     * Delete all messages for a bench
     * Called when bench is deleted or ride is completed
     */
    public void deleteBenchMessages(UUID benchId) {
        logger.info("Deleting all messages for bench: {}", benchId);
        
        List<Message> messages = messageRepository.findByBenchIdOrderByTimestampAsc(benchId);
        messageRepository.deleteAll(messages);
        
        logger.info("Deleted {} messages for bench: {}", messages.size(), benchId);
    }

    /**
     * Send system message to bench
     * Used for automated notifications (user joined, user left, etc.)
     */
    public void sendSystemMessage(UUID benchId, String content) {
        logger.info("Sending system message to bench: {}", benchId);

        ChatMessageDto systemMessage = new ChatMessageDto(
                benchId,
                null, // null sender for system messages
                "System",
                content,
                Instant.now()
        );

        // Broadcast without persisting
        String destination = "/topic/bench/" + benchId;
        messagingTemplate.convertAndSend(destination, systemMessage);

        logger.info("System message broadcasted to: {}", destination);
    }
}