package com.objet.jewelry.support;

import com.objet.jewelry.auth.AppUser;
import java.time.Instant;
import java.util.UUID;

public record InquiryDto(
        UUID id,
        UUID userId,
        String userName,
        String userEmail,
        String email,
        String type,
        String productId,
        UUID orderId,
        String subject,
        String body,
        String status,
        String adminReply,
        Instant createdAt,
        Instant updatedAt
) {

    public static InquiryDto from(InquiryEntity entity) {
        return from(entity, null);
    }

    public static InquiryDto from(InquiryEntity entity, AppUser user) {
        String name = user == null ? null : user.getName();
        String mail = user == null ? null : user.getEmail();
        return new InquiryDto(
                entity.getId(),
                entity.getUserId(),
                name,
                mail,
                mail,
                entity.getType().name(),
                entity.getProductId(),
                entity.getOrderId(),
                entity.getSubject(),
                entity.getBody(),
                entity.getStatus().name(),
                entity.getAdminReply(),
                entity.getCreatedAt(),
                entity.getUpdatedAt()
        );
    }
}
