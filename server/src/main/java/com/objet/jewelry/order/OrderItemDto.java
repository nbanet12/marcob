package com.objet.jewelry.order;

import java.util.UUID;

public record OrderItemDto(
        UUID id,
        String productId,
        Long productIdx,
        String productName,
        String productRef,
        String sizeLabel,
        String engraving,
        long unitPrice,
        int quantity,
        long lineTotal
) {

    public static OrderItemDto from(OrderItemEntity entity) {
        return new OrderItemDto(
                entity.getId(),
                entity.getProductId(),
                entity.getProductIdx(),
                entity.getProductName(),
                entity.getProductRef(),
                entity.getSizeLabel(),
                entity.getEngraving(),
                entity.getUnitPrice(),
                entity.getQuantity(),
                entity.lineTotal()
        );
    }
}
