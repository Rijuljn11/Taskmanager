package com.taskmanager.backend.dto.request;

import com.taskmanager.backend.enums.TaskStatus;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class TaskRequest {
    @NotBlank
    private String title;
    private String description;
    private TaskStatus status;
    private Long assignedToId;
}