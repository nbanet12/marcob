package com.objet.jewelry.cart;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record AddCartItemRequest(
        @NotNull Long productIdx,
        String size,
        @NotNull @Min(1) Integer quantity,
        String engraving
) {
}
