package com.objet.jewelry.order;

public record AdminOrderUpdateRequest(
        String status,
        String trackingNumber,
        String carrier,
        String note,
        String paymentStatus
) {
}
