package com.teamspace.backend.team;

import com.teamspace.backend.user.MemberResponse;
import com.teamspace.backend.user.Role;
import com.teamspace.backend.user.User;
import com.teamspace.backend.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class TeamControllerAuthorizationTest {

    @Mock
    private TeamRepository teamRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private Authentication authentication;

    @Test
    void nonAdminCannotCreateTeam() {
        User member = new User();
        member.setRole(Role.MEMBER);
        when(authentication.getName()).thenReturn("member@example.com");
        when(userRepository.findByEmail("member@example.com")).thenReturn(Optional.of(member));
        TeamController controller = new TeamController(teamRepository, userRepository);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> controller.createTeam(authentication, new CreateTeamRequest("Team")));

        assertEquals(HttpStatus.FORBIDDEN, exception.getStatusCode());
        assertEquals("Only ADMIN can create a team", exception.getReason());
        verifyNoInteractions(teamRepository);
    }

    @Test
    void adminWithExistingTeamGetsConflict() {
        User admin = new User();
        admin.setRole(Role.ADMIN);
        admin.setTeam(new Team());
        when(authentication.getName()).thenReturn("admin@example.com");
        when(userRepository.findByEmail("admin@example.com")).thenReturn(Optional.of(admin));
        TeamController controller = new TeamController(teamRepository, userRepository);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> controller.createTeam(authentication, new CreateTeamRequest("Team")));

        assertEquals(HttpStatus.CONFLICT, exception.getStatusCode());
        assertEquals("You already have a team", exception.getReason());
        verifyNoInteractions(teamRepository);
    }

    @Test
    void returnsMembersOfTheLoggedInUsersTeam() {
        Team team = new Team();
        team.setId(5L);
        User member = new User();
        member.setId(8L);
        member.setName("A Member");
        member.setEmail("member@example.com");
        member.setRole(Role.MEMBER);
        User admin = new User();
        admin.setTeam(team);
        when(authentication.getName()).thenReturn("admin@example.com");
        when(userRepository.findByEmail("admin@example.com")).thenReturn(Optional.of(admin));
        when(userRepository.findByTeamIdOrderByNameAsc(5L)).thenReturn(List.of(member));
        TeamController controller = new TeamController(teamRepository, userRepository);

        List<MemberResponse> members = controller.getTeamMembers(authentication);

        assertEquals(List.of(new MemberResponse(8L, "A Member", "member@example.com", Role.MEMBER)), members);
    }

    @Test
    void rejectsMemberListingWhenUserHasNoTeam() {
        User user = new User();
        when(authentication.getName()).thenReturn("user@example.com");
        when(userRepository.findByEmail("user@example.com")).thenReturn(Optional.of(user));
        TeamController controller = new TeamController(teamRepository, userRepository);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> controller.getTeamMembers(authentication));

        assertEquals(HttpStatus.FORBIDDEN, exception.getStatusCode());
        assertEquals("User is not in a team", exception.getReason());
        verifyNoInteractions(teamRepository);
    }
}
