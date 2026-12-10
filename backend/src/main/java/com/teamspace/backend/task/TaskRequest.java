package com.teamspace.backend.task;

import jakarta.validation.constraints.NotBlank;

import java.time.LocalDate;

public record TaskRequest(
        @NotBlank(message = "Title is required") String title,
        String description,
        TaskPriority priority,
        Long assigneeId,
        LocalDate dueDate) {
}
