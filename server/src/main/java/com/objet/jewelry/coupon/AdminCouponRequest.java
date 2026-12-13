package com.objet.jewelry.coupon;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record AdminCouponRequest(
        @NotBlank String code,
        @NotBlank String name,
        @NotNull CouponDiscountType discountType,
        @Positive long discountValue,
        Long minOrderAmount,
        String expiresAt,
        Integer maxUses,
        String email,
        Boolean active
) {
}
