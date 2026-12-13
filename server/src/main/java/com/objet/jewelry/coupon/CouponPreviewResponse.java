package com.objet.jewelry.coupon;

public record CouponPreviewResponse(
        String code,
        String name,
        long discountAmount,
        long payableAmount
) {
}
