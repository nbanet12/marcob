package com.objet.jewelry.support;

import com.objet.jewelry.auth.AppUser;
import java.time.Instant;
import java.util.UUID;

public record CustomRequestDto(
        UUID id,
        UUID userId,
        String userName,
        String userEmail,
        String email,
        String title,
        String description,
        String status,
        String adminNote,
        Instant createdAt,
        Instant updatedAt
) {

    public static CustomRequestDto from(CustomRequestEntity entity) {
        return from(entity, null);
    }

    public static CustomRequestDto from(CustomRequestEntity entity, AppUser user) {
        String name = user == null ? null : user.getName();
        String mail = user == null ? null : user.getEmail();
        return new CustomRequestDto(
                entity.getId(),
                entity.getUserId(),
                name,
                mail,
                mail,
                entity.getTitle(),
                entity.getDescription(),
                entity.getStatus().name(),
                entity.getAdminNote(),
                entity.getCreatedAt(),
                entity.getUpdatedAt()
        );
    }
}
