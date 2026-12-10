package com.teamspace.backend.auth;

import com.teamspace.backend.security.JwtService;
import com.teamspace.backend.user.Role;
import com.teamspace.backend.user.User;
import com.teamspace.backend.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthControllerTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private JwtService jwtService;

    @Test
    void loginRejectsRequestedRoleThatDiffersFromAccountRole() {
        User user = new User();
        user.setRole(Role.MEMBER);
        when(userRepository.findByEmail("member@example.com")).thenReturn(Optional.of(user));

        AuthController controller = new AuthController(
                userRepository, passwordEncoder, authenticationManager, jwtService);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> controller.login(new LoginRequest("member@example.com", "password", "ADMIN")));

        assertEquals(403, exception.getStatusCode().value());
        assertEquals("This account is not a ADMIN account", exception.getReason());
        verify(authenticationManager).authenticate(any());
    }

    @Test
    void loginReturnsAccountRoleWhenRequestedRoleMatches() {
        User user = new User();
        user.setName("Member");
        user.setEmail("member@example.com");
        user.setRole(Role.MEMBER);
        when(userRepository.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
        when(jwtService.generateToken(user)).thenReturn("token");

        AuthController controller = new AuthController(
                userRepository, passwordEncoder, authenticationManager, jwtService);

        AuthResponse response = controller.login(
                new LoginRequest(user.getEmail(), "password", "MEMBER"));

        assertEquals(Role.MEMBER, response.role());
    }
}
