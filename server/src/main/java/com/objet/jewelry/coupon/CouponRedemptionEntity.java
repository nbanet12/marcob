package com.objet.jewelry.coupon;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "coupon_redemptions")
public class CouponRedemptionEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "coupon_id", nullable = false)
    private UUID couponId;

    @Column(name = "user_id")
    private UUID userId;

    @Column(name = "order_id", nullable = false, unique = true)
    private UUID orderId;

    @Column(name = "discount_amount", nullable = false)
    private long discountAmount;

    @Column(nullable = false)
    private boolean released = false;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    protected CouponRedemptionEntity() {
    }

    public CouponRedemptionEntity(UUID couponId, UUID userId, UUID orderId, long discountAmount) {
        this.couponId = couponId;
        this.userId = userId;
        this.orderId = orderId;
        this.discountAmount = discountAmount;
    }

    public UUID getCouponId() { return couponId; }
    public UUID getUserId() { return userId; }
    public UUID getOrderId() { return orderId; }
    public long getDiscountAmount() { return discountAmount; }
    public Instant getCreatedAt() { return createdAt; }
    public boolean isReleased() { return released; }
    public void setReleased(boolean released) { this.released = released; }
}
