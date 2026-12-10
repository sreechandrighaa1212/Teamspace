package com.teamspace.backend.user;

import com.teamspace.backend.team.Team;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class MentorControllerTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private Authentication authentication;

    @Test
    void createsMentorOnAdminsTeamAndReturnsSafeResponse() {
        Team team = new Team();
        User admin = user(Role.ADMIN, team);
        when(authentication.getName()).thenReturn("admin@example.com");
        when(userRepository.findByEmail("admin@example.com")).thenReturn(Optional.of(admin));
        when(userRepository.existsByEmail("mentor@example.com")).thenReturn(false);
        when(passwordEncoder.encode("mentor-password")).thenReturn("bcrypt-hash");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User saved = invocation.getArgument(0);
            saved.setId(7L);
            return saved;
        });

        MentorController controller = new MentorController(userRepository, passwordEncoder);
        var response = controller.createMentor(
                authentication,
                new CreateMentorRequest("Mentor", "mentor@example.com", "mentor-password"));

        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        assertEquals(new MemberResponse(7L, "Mentor", "mentor@example.com", Role.MENTOR), response.getBody());

        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());
        User createdUser = userCaptor.getValue();
        assertEquals(team, createdUser.getTeam());
        assertEquals("bcrypt-hash", createdUser.getPasswordHash());
        assertEquals(Role.MENTOR, createdUser.getRole());
    }

    @Test
    void rejectsNonAdmin() {
        User member = user(Role.MEMBER, new Team());
        when(authentication.getName()).thenReturn("member@example.com");
        when(userRepository.findByEmail("member@example.com")).thenReturn(Optional.of(member));
        MentorController controller = new MentorController(userRepository, passwordEncoder);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> controller.createMentor(
                        authentication,
                        new CreateMentorRequest("Mentor", "mentor@example.com", "mentor-password")));

        assertEquals(HttpStatus.FORBIDDEN, exception.getStatusCode());
        assertEquals("Only ADMIN can create a mentor", exception.getReason());
        verify(userRepository, never()).existsByEmail("mentor@example.com");
    }

    @Test
    void rejectsAdminWithoutTeam() {
        User admin = user(Role.ADMIN, null);
        when(authentication.getName()).thenReturn("admin@example.com");
        when(userRepository.findByEmail("admin@example.com")).thenReturn(Optional.of(admin));
        MentorController controller = new MentorController(userRepository, passwordEncoder);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> controller.createMentor(
                        authentication,
                        new CreateMentorRequest("Mentor", "mentor@example.com", "mentor-password")));

        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatusCode());
        assertEquals("Create your team first", exception.getReason());
        verify(userRepository, never()).existsByEmail("mentor@example.com");
    }

    @Test
    void rejectsAlreadyRegisteredEmail() {
        User admin = user(Role.ADMIN, new Team());
        when(authentication.getName()).thenReturn("admin@example.com");
        when(userRepository.findByEmail("admin@example.com")).thenReturn(Optional.of(admin));
        when(userRepository.existsByEmail("mentor@example.com")).thenReturn(true);
        MentorController controller = new MentorController(userRepository, passwordEncoder);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> controller.createMentor(
                        authentication,
                        new CreateMentorRequest("Mentor", "mentor@example.com", "mentor-password")));

        assertEquals(HttpStatus.CONFLICT, exception.getStatusCode());
        assertEquals("Email already registered", exception.getReason());
        verify(userRepository, never()).save(any(User.class));
        verify(passwordEncoder, never()).encode(any());
    }

    private static User user(Role role, Team team) {
        User user = new User();
        user.setRole(role);
        user.setTeam(team);
        return user;
    }
}
