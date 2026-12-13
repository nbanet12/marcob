package com.objet.jewelry.coupon;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;

public record CouponPreviewRequest(
        @NotBlank String code,
        @PositiveOrZero long amount
) {
}
