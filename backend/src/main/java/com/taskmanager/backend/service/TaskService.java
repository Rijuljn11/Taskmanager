package com.taskmanager.backend.service;

import com.taskmanager.backend.dto.request.TaskRequest;
import com.taskmanager.backend.dto.response.TaskResponse;
import com.taskmanager.backend.entity.Task;
import com.taskmanager.backend.entity.User;
import com.taskmanager.backend.enums.TaskStatus;
import com.taskmanager.backend.repository.TaskRepository;
import com.taskmanager.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final UserService userService;

    public TaskResponse createTask(TaskRequest req, String creatorEmail) {
        User creator = userRepository.findByEmail(creatorEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        User assignee = req.getAssignedToId() != null
                ? userRepository.findById(req.getAssignedToId())
                .orElseThrow(() -> new RuntimeException("Assignee not found"))
                : null;

        Task task = Task.builder()
                .title(req.getTitle())
                .description(req.getDescription())
                .status(req.getStatus() != null ? req.getStatus() : TaskStatus.TODO)
                .assignedTo(assignee)
                .createdBy(creator)
                .build();
        return toResponse(taskRepository.save(task));
    }

    public List<TaskResponse> getTasks(String status, Long assignedTo) {
        if (status != null && assignedTo != null)
            return taskRepository.findByStatusAndAssignedToId(TaskStatus.valueOf(status), assignedTo)
                    .stream().map(this::toResponse).toList();
        if (status != null)
            return taskRepository.findByStatus(TaskStatus.valueOf(status))
                    .stream().map(this::toResponse).toList();
        if (assignedTo != null)
            return taskRepository.findByAssignedToId(assignedTo)
                    .stream().map(this::toResponse).toList();
        return taskRepository.findAll().stream().map(this::toResponse).toList();
    }

    public TaskResponse getTaskById(Long id) {
        return taskRepository.findById(id).map(this::toResponse)
                .orElseThrow(() -> new RuntimeException("Task not found"));
    }

    public TaskResponse updateTask(Long id, TaskRequest req, String userEmail) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Task not found"));

        task.setTitle(req.getTitle());
        if (req.getDescription() != null) task.setDescription(req.getDescription());
        if (req.getStatus() != null) task.setStatus(req.getStatus());
        if (req.getAssignedToId() != null) {
            User assignee = userRepository.findById(req.getAssignedToId())
                    .orElseThrow(() -> new RuntimeException("Assignee not found"));
            task.setAssignedTo(assignee);
        }
        return toResponse(taskRepository.save(task));
    }

    public void deleteTask(Long id) {
        if (!taskRepository.existsById(id))
            throw new RuntimeException("Task not found");
        taskRepository.deleteById(id);
    }

    private TaskResponse toResponse(Task t) {
        TaskResponse r = new TaskResponse();
        r.setId(t.getId());
        r.setTitle(t.getTitle());
        r.setDescription(t.getDescription());
        r.setStatus(t.getStatus().name());
        r.setCreatedAt(t.getCreatedAt());
        r.setUpdatedAt(t.getUpdatedAt());
        if (t.getAssignedTo() != null) r.setAssignedTo(userService.toResponse(t.getAssignedTo()));
        if (t.getCreatedBy() != null) r.setCreatedBy(userService.toResponse(t.getCreatedBy()));
        return r;
    }
}