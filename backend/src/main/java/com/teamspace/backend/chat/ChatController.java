package com.teamspace.backend.chat;

import com.teamspace.backend.team.Team;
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

import java.util.List;

@RestController
@RequestMapping("/api/messages")
public class ChatController {

    private final MessageRepository messageRepository;
    private final UserRepository userRepository;

    public ChatController(MessageRepository messageRepository, UserRepository userRepository) {
        this.messageRepository = messageRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public List<MessageResponse> getMessages(Authentication authentication) {
        User user = requireTeamMember(authentication.getName());
        return messageRepository.findTop50ByTeamIdOrderByCreatedAtAsc(user.getTeam().getId())
                .stream()
                .map(MessageResponse::from)
                .toList();
    }

    @PostMapping
    @Transactional
    public ResponseEntity<MessageResponse> createMessage(
            Authentication authentication,
            @Valid @RequestBody MessageRequest request) {
        User user = requireTeamMember(authentication.getName());

        Message message = new Message();
        message.setText(request.text());
        message.setSender(user);
        message.setTeam(user.getTeam());
        Message savedMessage = messageRepository.save(message);

        return ResponseEntity.status(HttpStatus.CREATED).body(MessageResponse.from(savedMessage));
    }

    private User requireTeamMember(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(ChatController::userHasNoTeam);
        Team team = user.getTeam();
        if (team == null) {
            throw userHasNoTeam();
        }
        return user;
    }

    private static ResponseStatusException userHasNoTeam() {
        return new ResponseStatusException(HttpStatus.FORBIDDEN, "User is not in a team");
    }
}
