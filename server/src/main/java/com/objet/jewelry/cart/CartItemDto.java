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
        String engraving,
        int quantity,
        long lineTotal
) {
}
