package com.teamspace.backend.user;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminUserInitializerTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Test
    void createsAdminWithEncodedPasswordWhenConfiguredAndAbsent() {
        when(userRepository.existsByRole(Role.ADMIN)).thenReturn(false);
        when(passwordEncoder.encode("admin-password")).thenReturn("encoded-password");

        AdminUserInitializer initializer = new AdminUserInitializer(
                userRepository, passwordEncoder, "admin@example.com", "admin-password", "Admin User");
        initializer.run();

        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());
        User admin = userCaptor.getValue();
        assertEquals("Admin User", admin.getName());
        assertEquals("admin@example.com", admin.getEmail());
        assertEquals("encoded-password", admin.getPasswordHash());
        assertEquals(Role.ADMIN, admin.getRole());
    }

    @Test
    void skipsCreationWhenAdminCredentialsAreMissing() {
        when(userRepository.existsByRole(Role.ADMIN)).thenReturn(false);

        AdminUserInitializer initializer = new AdminUserInitializer(
                userRepository, passwordEncoder, "admin@example.com", " ", "Admin");
        initializer.run();

        verify(userRepository, never()).save(org.mockito.ArgumentMatchers.any(User.class));
        verify(passwordEncoder, never()).encode(org.mockito.ArgumentMatchers.anyString());
    }
}
