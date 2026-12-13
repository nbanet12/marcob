package com.objet.jewelry.coupon;

import java.time.Instant;
import java.util.UUID;

public record CouponUseDto(
        UUID couponId,
        String code,
        String name,
        long discountAmount,
        UUID orderId,
        String orderRef,
        Instant usedAt,
        boolean released
) {
}
