package com.objet.jewelry.payment;

import jakarta.validation.constraints.NotBlank;

public record FailPaymentRequest(
        @NotBlank String orderId,
        String code,
        String message
) {
}
