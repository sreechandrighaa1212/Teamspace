package com.teamspace.backend.team;

import com.teamspace.backend.user.MemberResponse;
import com.teamspace.backend.user.Role;
import com.teamspace.backend.user.User;
import com.teamspace.backend.user.UserRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.util.List;
import java.util.Locale;

@RestController
@RequestMapping("/api/teams")
public class TeamController {

    private static final char[] INVITE_CODE_CHARACTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".toCharArray();
    private static final SecureRandom RANDOM = new SecureRandom();

    private final TeamRepository teamRepository;
    private final UserRepository userRepository;

    public TeamController(TeamRepository teamRepository, UserRepository userRepository) {
        this.teamRepository = teamRepository;
        this.userRepository = userRepository;
    }

    @PostMapping
    @Transactional
    public ResponseEntity<TeamResponse> createTeam(
            Authentication authentication,
            @Valid @RequestBody CreateTeamRequest request) {
        User user = findUser(authentication.getName());
        if (user.getRole() != Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only ADMIN can create a team");
        }
        if (user.getTeam() != null) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You already have a team");
        }

        Team team = new Team();
        team.setName(request.name());
        team.setInviteCode(generateUniqueInviteCode());
        team = teamRepository.save(team);

        user.setTeam(team);
        userRepository.save(user);

        return ResponseEntity.status(HttpStatus.CREATED).body(TeamResponse.from(team));
    }

    @PostMapping("/join")
    @Transactional
    public TeamResponse joinTeam(
            Authentication authentication,
            @Valid @RequestBody JoinTeamRequest request) {
        String inviteCode = request.inviteCode().trim().toUpperCase(Locale.ROOT);
        Team team = teamRepository.findByInviteCode(inviteCode)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Team invite code not found"));

        User user = findUser(authentication.getName());
        user.setTeam(team);
        userRepository.save(user);
        return TeamResponse.from(team);
    }

    @GetMapping("/me")
    @Transactional(readOnly = true)
    public TeamResponse getMyTeam(Authentication authentication) {
        User user = findUser(authentication.getName());
        if (user.getTeam() == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "You are not in a team");
        }
        return TeamResponse.from(user.getTeam());
    }

    @GetMapping("/members")
    @Transactional(readOnly = true)
    public List<MemberResponse> getTeamMembers(Authentication authentication) {
        User user = findUser(authentication.getName());
        if (user.getTeam() == null) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "User is not in a team");
        }
        return userRepository.findByTeamIdOrderByNameAsc(user.getTeam().getId())
                .stream()
                .map(MemberResponse::from)
                .toList();
    }

    private User findUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    private String generateUniqueInviteCode() {
        String inviteCode;
        do {
            StringBuilder code = new StringBuilder(6);
            for (int i = 0; i < 6; i++) {
                code.append(INVITE_CODE_CHARACTERS[RANDOM.nextInt(INVITE_CODE_CHARACTERS.length)]);
            }
            inviteCode = code.toString();
        } while (teamRepository.existsByInviteCode(inviteCode));
        return inviteCode;
    }
}
