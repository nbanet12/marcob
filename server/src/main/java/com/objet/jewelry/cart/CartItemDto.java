package com.objet.jewelry.cart;

import java.util.UUID;

public record CartItemDto(
        UUID id,
        String productId,
        Long productIdx,
        String productName,
        String productRef,
        long unitPrice,
        String imageUrl,
        String sizeLabel,
        String materialLabel,
        String gemstoneLabel,
        long basePrice,
        long materialPrice,
        long sizePrice,
        long gemstonePrice,
        boolean available,
        String unavailableReason,
        String engraving,
        int quantity,
        long lineTotal
) {
}
