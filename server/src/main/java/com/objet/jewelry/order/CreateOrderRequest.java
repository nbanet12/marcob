package com.objet.jewelry.order;

import jakarta.validation.constraints.NotBlank;
import java.util.List;

public record CreateOrderRequest(
        Boolean fromCart,
        @jakarta.validation.constraints.Size(max = 100) List<@jakarta.validation.Valid @jakarta.validation.constraints.NotNull OrderItemRequest> items,
        @NotBlank String shippingName,
        @NotBlank String shippingPhone,
        @NotBlank String shippingAddress,
        String shippingMemo,
        String customerName,
        String customerEmail,
        String customerPhone,
        String note,
        String shippingZip,
        String shippingAddressLine,
        String shippingAddressDetail,
        Boolean saveAsDefaultAddress,
        String couponCode
) {

    public boolean isFromCart() {
        return fromCart != null && fromCart;
    }
}
