package com.objet.jewelry.coupon;

import java.time.Instant;
import java.util.UUID;

public record CouponMemberDto(
        UUID id,
        String name,
        String email,
        String role,
        Instant createdAt,
        boolean granted
) {
}
