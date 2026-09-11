package com.objet.jewelry.support;

public record AdminCustomRequestUpdateRequest(
        String status,
        String adminNote,
        Long quoteAmount,
        String etaNote
) {
}
