package com.teamspace.backend.task;

import com.teamspace.backend.team.Team;
import com.teamspace.backend.user.Role;
import com.teamspace.backend.user.User;
import com.teamspace.backend.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.api.function.Executable;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class TaskServiceAuthorizationTest {

    @Mock
    private TaskRepository taskRepository;

    @Mock
    private UserRepository userRepository;

    @Test
    void mentorCannotCreateUpdateMoveOrDeleteTasks() {
        User mentor = new User();
        mentor.setRole(Role.MENTOR);
        when(userRepository.findByEmail("mentor@example.com")).thenReturn(Optional.of(mentor));
        TaskService taskService = new TaskService(taskRepository, userRepository);
        TaskRequest request = new TaskRequest("Task", null, null, null, null);

        assertMentorForbidden(() -> taskService.createTask("mentor@example.com", request));
        assertMentorForbidden(() -> taskService.updateTask("mentor@example.com", 1L, request));
        assertMentorForbidden(() -> taskService.updateStatus("mentor@example.com", 1L, TaskStatus.DONE));
        assertMentorForbidden(() -> taskService.deleteTask("mentor@example.com", 1L));

        verify(userRepository, times(4)).findByEmail("mentor@example.com");
        verifyNoInteractions(taskRepository);
    }

    @Test
    void memberCannotDeleteTasks() {
        User member = new User();
        member.setRole(Role.MEMBER);
        when(userRepository.findByEmail("member@example.com")).thenReturn(Optional.of(member));
        TaskService taskService = new TaskService(taskRepository, userRepository);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> taskService.deleteTask("member@example.com", 1L));

        assertEquals(HttpStatus.FORBIDDEN, exception.getStatusCode());
        assertEquals("Only ADMIN can delete tasks", exception.getReason());
        verifyNoInteractions(taskRepository);
    }

    @Test
    void createAndUpdateRejectAssigneesOutsideTheUsersTeam() {
        Team team = new Team();
        team.setId(1L);
        Team otherTeam = new Team();
        otherTeam.setId(2L);
        User member = new User();
        member.setRole(Role.MEMBER);
        member.setTeam(team);
        User otherMember = new User();
        otherMember.setTeam(otherTeam);
        Task existingTask = new Task();
        existingTask.setTeam(team);
        when(userRepository.findByEmail("member@example.com")).thenReturn(Optional.of(member));
        when(userRepository.findById(99L)).thenReturn(Optional.of(otherMember));
        when(taskRepository.findById(1L)).thenReturn(Optional.of(existingTask));
        TaskService taskService = new TaskService(taskRepository, userRepository);
        TaskRequest request = new TaskRequest("Task", null, null, 99L, null);

        assertAssigneeBadRequest(() -> taskService.createTask("member@example.com", request));
        assertAssigneeBadRequest(() -> taskService.updateTask("member@example.com", 1L, request));
    }

    private static void assertMentorForbidden(Executable action) {
        ResponseStatusException exception = assertThrows(ResponseStatusException.class, action);
        assertEquals(HttpStatus.FORBIDDEN, exception.getStatusCode());
        assertEquals("Mentors cannot change tasks", exception.getReason());
    }

    private static void assertAssigneeBadRequest(Executable action) {
        ResponseStatusException exception = assertThrows(ResponseStatusException.class, action);
        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatusCode());
        assertEquals("Assignee must be in your team", exception.getReason());
    }
}
