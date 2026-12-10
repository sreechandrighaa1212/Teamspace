package com.teamspace.backend.chat;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MessageRepository extends JpaRepository<Message, Long> {

    @Query(value = """
            SELECT *
            FROM (
                SELECT *
                FROM messages
                WHERE team_id = :teamId
                ORDER BY created_at DESC, id DESC
                LIMIT 50
            ) recent_messages
            ORDER BY created_at ASC, id ASC
            """, nativeQuery = true)
    List<Message> findTop50ByTeamIdOrderByCreatedAtAsc(@Param("teamId") Long teamId);
}
