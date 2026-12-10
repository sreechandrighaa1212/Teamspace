package com.teamspace.backend.team;

public record TeamResponse(Long id, String name, String inviteCode) {

    public static TeamResponse from(Team team) {
        return new TeamResponse(team.getId(), team.getName(), team.getInviteCode());
    }
}
