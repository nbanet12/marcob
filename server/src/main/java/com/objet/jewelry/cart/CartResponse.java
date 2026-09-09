package com.objet.jewelry.cart;

import java.util.List;

public record CartResponse(List<CartItemDto> items, long totalAmount) {
}
