package com.objet.jewelry.coupon;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CouponGrantRepository extends JpaRepository<CouponGrantEntity, UUID> {

    List<CouponGrantEntity> findAllByUserId(UUID userId);

    List<CouponGrantEntity> findAllByCouponId(UUID couponId);

    boolean existsByCouponId(UUID couponId);

    boolean existsByCouponIdAndUserId(UUID couponId, UUID userId);

    long countByCouponId(UUID couponId);

    void deleteAllByCouponId(UUID couponId);

    void deleteByCouponIdAndUserId(UUID couponId, UUID userId);
}
