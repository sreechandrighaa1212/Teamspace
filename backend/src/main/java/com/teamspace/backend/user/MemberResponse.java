package com.teamspace.backend.user;

public record MemberResponse(Long id, String name, String email, Role role) {

    public static MemberResponse from(User user) {
        return new MemberResponse(user.getId(), user.getName(), user.getEmail(), user.getRole());
    }
}
