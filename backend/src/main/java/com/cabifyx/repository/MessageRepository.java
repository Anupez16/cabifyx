// ============================================
// File: MessageRepository.java
// ============================================
package com.cabifyx.repository;

import com.cabifyx.entity.Message;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

/**
 * Repository for Message entity operations
 */
@Repository
public interface MessageRepository extends JpaRepository<Message, UUID> {
    List<Message> findByBenchIdOrderByTimestampAsc(UUID benchId);
    Long countByBenchId(UUID benchId);
}