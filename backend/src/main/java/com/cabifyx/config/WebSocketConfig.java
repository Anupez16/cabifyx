package com.cabifyx.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

/**
 * WebSocket configuration for real-time chat and notifications
 * Uses STOMP protocol over SockJS for browser compatibility
 * 
 * Features:
 * - Real-time chat in shared ride benches
 * - Live ride status updates
 * - Driver assignment notifications
 * 
 * Connection URL: ws://localhost:8080/api/ws
 * 
 * Usage:
 * - Subscribe to: /topic/bench/{benchId} for chat messages
 * - Send messages to: /app/chat/send
 */
@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    /**
     * Configure message broker
     * - /topic: For broadcasting messages to multiple subscribers (pub-sub model)
     * - /queue: For point-to-point messages (one-to-one)
     * - /app: Prefix for messages from clients to server
     */
    @Override
    public void configureMessageBroker(MessageBrokerRegistry config) {
        // Enable a simple in-memory message broker for broadcasting
        // Messages sent to /topic will be broadcast to all subscribers
        config.enableSimpleBroker("/topic", "/queue");
        
        // Prefix for messages from clients
        // Client sends to /app/chat/send, server handles at @MessageMapping("/chat/send")
        config.setApplicationDestinationPrefixes("/app");
    }

    /**
     * Register STOMP endpoints with SockJS fallback
     * SockJS provides fallback options for browsers that don't support WebSocket
     */
    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        // Register WebSocket endpoint
        registry.addEndpoint("/ws")
                // Allow connections from these origins (frontend URLs)
                .setAllowedOrigins(
                        "http://localhost:3000",
                        "http://localhost:3001", 
                        "http://localhost:5173"
                )
                // Enable SockJS fallback options
                .withSockJS();
    }
}