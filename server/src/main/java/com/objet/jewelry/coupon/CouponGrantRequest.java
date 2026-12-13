package com.objet.jewelry.coupon;

import jakarta.validation.constraints.NotEmpty;
import java.util.List;
import java.util.UUID;

public record CouponGrantRequest(
        @NotEmpty List<UUID> userIds
) {
}
