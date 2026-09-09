package com.objet.jewelry.support;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record CreateInquiryRequest(
        @NotNull InquiryType type,
        Long productIdx,
        UUID orderId,
        @NotBlank String subject,
        @NotBlank String body
) {
}
