package com.objet.jewelry.coupon;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

class CouponDiscountTest {

    @Test
    void amountAndPercentStayBelowTheOrderTotal() {
        assertEquals(3_000, CouponDiscount.amount(CouponDiscountType.AMOUNT, 3_000, 10_000));
        assertEquals(1_000, CouponDiscount.amount(CouponDiscountType.PERCENT, 10, 10_000));
    }

    @Test
    void fullCoverIsRejected() {
        assertThrows(ResponseStatusException.class, () -> CouponDiscount.amount(CouponDiscountType.AMOUNT, 10_000, 10_000));
        assertThrows(ResponseStatusException.class, () -> CouponDiscount.amount(CouponDiscountType.PERCENT, 100, 10_000));
    }
}
