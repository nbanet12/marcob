package com.objet.jewelry.coupon;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(
        name = "coupon_grants",
        uniqueConstraints = @UniqueConstraint(name = "uk_coupon_grant_user", columnNames = {"coupon_id", "user_id"})
)
public class CouponGrantEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "coupon_id", nullable = false)
    private UUID couponId;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    protected CouponGrantEntity() {
    }

    public CouponGrantEntity(UUID couponId, UUID userId) {
        this.couponId = couponId;
        this.userId = userId;
    }

    public UUID getCouponId() {
        return couponId;
    }

    public UUID getUserId() {
        return userId;
    }
}
