package com.objet.jewelry.coupon;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

public final class CouponDiscount {

    private CouponDiscount() {
    }

    public static long amount(CouponDiscountType type, long value, long subtotal) {
        if (type == null || value <= 0 || subtotal <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "적용할 수 없는 쿠폰입니다.");
        }
        long discount = type == CouponDiscountType.PERCENT
                ? Math.multiplyExact(subtotal, value) / 100
                : value;
        if (discount <= 0 || discount >= subtotal) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "결제 금액이 0원이 되는 쿠폰은 사용할 수 없습니다.");
        }
        return discount;
    }
}
