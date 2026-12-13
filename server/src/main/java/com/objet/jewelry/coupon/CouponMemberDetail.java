package com.objet.jewelry.coupon;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record CouponMemberDetail(
        UUID id,
        String name,
        String email,
        String role,
        Instant createdAt,
        List<CouponDto> held,
        List<CouponUseDto> uses
) {
}
