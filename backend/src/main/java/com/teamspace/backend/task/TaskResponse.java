package com.teamspace.backend.task;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record TaskResponse(
        Long id,
        String title,
        String description,
        TaskStatus status,
        TaskPriority priority,
        String assigneeName,
        Long assigneeId,
        LocalDate dueDate,
        LocalDateTime createdAt) {

    public static TaskResponse from(Task task) {
        return new TaskResponse(
                task.getId(),
                task.getTitle(),
                task.getDescription(),
                task.getStatus(),
                task.getPriority(),
                task.getAssignee() == null ? null : task.getAssignee().getName(),
                task.getAssignee() == null ? null : task.getAssignee().getId(),
                task.getDueDate(),
                task.getCreatedAt());
    }
}
