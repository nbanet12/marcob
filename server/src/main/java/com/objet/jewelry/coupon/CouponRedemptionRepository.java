package com.objet.jewelry.coupon;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CouponRedemptionRepository extends JpaRepository<CouponRedemptionEntity, UUID> {

    Optional<CouponRedemptionEntity> findByOrderId(UUID orderId);

    boolean existsByCouponIdAndUserIdAndReleasedFalse(UUID couponId, UUID userId);

    List<CouponRedemptionEntity> findAllByUserIdOrderByCreatedAtDesc(UUID userId);
}
