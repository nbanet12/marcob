package com.objet.jewelry.coupon;

import java.time.Instant;
import java.util.UUID;

public record CouponDto(
        UUID id,
        String code,
        String name,
        String discountType,
        long discountValue,
        long minOrderAmount,
        Instant expiresAt,
        Integer maxUses,
        int usedCount,
        boolean active,
        UUID userId,
        String userEmail,
        Instant createdAt,
        boolean available,
        int holderCount
) {
    public static CouponDto of(CouponEntity entity, String userEmail, boolean available, int holderCount) {
        return new CouponDto(
                entity.getId(),
                entity.getCode(),
                entity.getName(),
                entity.getDiscountType().name(),
                entity.getDiscountValue(),
                entity.getMinOrderAmount(),
                entity.getExpiresAt(),
                entity.getMaxUses(),
                entity.getUsedCount(),
                entity.isActive(),
                entity.getUserId(),
                userEmail,
                entity.getCreatedAt(),
                available,
                holderCount
        );
    }
}
