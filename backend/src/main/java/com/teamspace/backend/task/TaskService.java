package com.teamspace.backend.task;

import com.teamspace.backend.team.Team;
import com.teamspace.backend.user.Role;
import com.teamspace.backend.user.User;
import com.teamspace.backend.user.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    public TaskService(TaskRepository taskRepository, UserRepository userRepository) {
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> getTasks(String email) {
        Team team = requireTeam(requireUser(email));
        return taskRepository.findByTeamIdOrderByCreatedAtDesc(team.getId()).stream()
                .map(TaskResponse::from)
                .toList();
    }

    @Transactional
    public TaskResponse createTask(String email, TaskRequest request) {
        User user = requireUser(email);
        requireTaskChangePermission(user);
        Team team = requireTeam(user);

        Task task = new Task();
        task.setTitle(request.title());
        task.setDescription(request.description());
        if (request.priority() != null) {
            task.setPriority(request.priority());
        }
        task.setAssignee(resolveAssignee(request.assigneeId(), team));
        task.setDueDate(request.dueDate());
        task.setTeam(team);
        return TaskResponse.from(taskRepository.save(task));
    }

    @Transactional
    public TaskResponse updateTask(String email, Long taskId, TaskRequest request) {
        User user = requireUser(email);
        requireTaskChangePermission(user);
        Team team = requireTeam(user);
        Task task = requireTaskForTeam(taskId, team);

        task.setTitle(request.title());
        task.setDescription(request.description());
        if (request.priority() != null) {
            task.setPriority(request.priority());
        }
        task.setAssignee(resolveAssignee(request.assigneeId(), team));
        task.setDueDate(request.dueDate());
        return TaskResponse.from(taskRepository.save(task));
    }

    @Transactional
    public TaskResponse updateStatus(String email, Long taskId, TaskStatus status) {
        User user = requireUser(email);
        requireTaskChangePermission(user);
        Team team = requireTeam(user);
        Task task = requireTaskForTeam(taskId, team);
        task.setStatus(status);
        return TaskResponse.from(taskRepository.save(task));
    }

    @Transactional
    public void deleteTask(String email, Long taskId) {
        User user = requireUser(email);
        if (user.getRole() == Role.MENTOR) {
            throw mentorsCannotChangeTasks();
        }
        if (user.getRole() != Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only ADMIN can delete tasks");
        }
        Team team = requireTeam(user);
        Task task = requireTaskForTeam(taskId, team);
        taskRepository.delete(task);
    }

    private User requireUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "User is not in a team"));
    }

    private Team requireTeam(User user) {
        if (user.getTeam() == null) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "User is not in a team");
        }
        return user.getTeam();
    }

    private void requireTaskChangePermission(User user) {
        if (user.getRole() == Role.MENTOR) {
            throw mentorsCannotChangeTasks();
        }
        if (user.getRole() != Role.ADMIN && user.getRole() != Role.MEMBER) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only ADMIN and MEMBER can change tasks");
        }
    }

    private ResponseStatusException mentorsCannotChangeTasks() {
        return new ResponseStatusException(HttpStatus.FORBIDDEN, "Mentors cannot change tasks");
    }

    private Task requireTaskForTeam(Long taskId, Team team) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found"));
        if (!task.getTeam().getId().equals(team.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Task does not belong to your team");
        }
        return task;
    }

    private User resolveAssignee(Long assigneeId, Team team) {
        if (assigneeId == null) {
            return null;
        }
        User assignee = userRepository.findById(assigneeId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Assignee must be in your team"));
        if (assignee.getTeam() == null || !assignee.getTeam().getId().equals(team.getId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Assignee must be in your team");
        }
        return assignee;
    }
}
