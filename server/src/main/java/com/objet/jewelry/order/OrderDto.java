package com.objet.jewelry.order;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record OrderDto(
        UUID id,
        String ref,
        UUID userId,
        boolean guest,
        String status,
        String paymentStatus,
        String customerName,
        String customerEmail,
        String customerPhone,
        String shippingName,
        String shippingPhone,
        String shippingAddress,
        String shippingMemo,
        String trackingNumber,
        String carrier,
        String trackingUrl,
        Instant shippedAt,
        String note,
        long totalAmount,
        String paymentKey,
        String paymentMethod,
        Instant paidAt,
        List<OrderItemDto> items,
        Instant createdAt,
        Instant updatedAt,
        String couponCode,
        long discountAmount
) {

    public static OrderDto from(OrderEntity entity) {
        return new OrderDto(
                entity.getId(),
                entity.getRef(),
                entity.getUserId(),
                entity.isGuest(),
                entity.getStatus().name(),
                entity.getPaymentStatus().name(),
                entity.getCustomerName(),
                entity.getCustomerEmail(),
                entity.getCustomerPhone(),
                entity.getShippingName(),
                entity.getShippingPhone(),
                entity.getShippingAddress(),
                entity.getShippingMemo(),
                entity.getTrackingNumber(),
                entity.getCarrier(),
                CarrierTracking.trackingUrl(entity.getCarrier(), entity.getTrackingNumber()),
                entity.getShippedAt(),
                entity.getNote(),
                entity.getTotalAmount(),
                entity.getPaymentKey(),
                entity.getPaymentMethod(),
                entity.getPaidAt(),
                entity.getItems().stream().map(OrderItemDto::from).toList(),
                entity.getCreatedAt(),
                entity.getUpdatedAt(),
                entity.getCouponCode(),
                entity.getDiscountAmount()
        );
    }
}
