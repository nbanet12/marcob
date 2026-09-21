package com.objet.jewelry.order;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record OrderItemRequest(
        @NotNull Long productIdx,
        String size,
        String material,
        String gemstone,
        String engraving,
        @NotNull @Min(1) Integer quantity
) {
}
