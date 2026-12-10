package com.teamspace.backend.chat;

import java.time.LocalDateTime;

public record MessageResponse(
        Long id,
        String text,
        String senderName,
        String senderEmail,
        LocalDateTime createdAt) {

    public static MessageResponse from(Message message) {
        return new MessageResponse(
                message.getId(),
                message.getText(),
                message.getSender().getName(),
                message.getSender().getEmail(),
                message.getCreatedAt());
    }
}
