package com.teamspace.backend.chat;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record MessageRequest(
        @NotBlank(message = "Message text is required")
        @Size(max = 1000, message = "Message text must be 1000 characters or fewer")
        String text) {
}
