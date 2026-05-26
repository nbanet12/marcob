package com.objet.jewelry.auth.dto;

import com.objet.jewelry.auth.AppUser;
import com.objet.jewelry.auth.UserRole;
import java.util.UUID;

public record UserDto(UUID id, String email, String name, UserRole role) {

    public static UserDto from(AppUser user) {
        return new UserDto(user.getId(), user.getEmail(), user.getName(), user.getRole());
    }
}
