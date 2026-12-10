package com.teamspace.backend.user;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/mentors")
public class MentorController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public MentorController(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping
    @Transactional
    public ResponseEntity<MemberResponse> createMentor(
            Authentication authentication,
            @Valid @RequestBody CreateMentorRequest request) {
        User admin = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        if (admin.getRole() != Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only ADMIN can create a mentor");
        }
        if (admin.getTeam() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Create your team first");
        }
        if (userRepository.existsByEmail(request.email())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered");
        }

        User mentor = new User();
        mentor.setName(request.name());
        mentor.setEmail(request.email());
        mentor.setPasswordHash(passwordEncoder.encode(request.password()));
        mentor.setRole(Role.MENTOR);
        mentor.setTeam(admin.getTeam());

        User savedMentor = userRepository.save(mentor);
        return ResponseEntity.status(HttpStatus.CREATED).body(MemberResponse.from(savedMentor));
    }
}
