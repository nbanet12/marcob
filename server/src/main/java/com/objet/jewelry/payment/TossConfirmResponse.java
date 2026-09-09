package com.objet.jewelry.payment;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public record TossConfirmResponse(
        String paymentKey,
        String orderId,
        String status,
        String method,
        Long totalAmount,
        String requestedAt,
        String approvedAt,
        Card card
) {

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Card(String company, String number) {
    }

    public String methodLabel() {
        String label = method == null || method.isBlank() ? "카드" : method;
        if (card == null) {
            return label;
        }
        if (card.company() != null && !card.company().isBlank()) {
            label = label + " · " + card.company();
        }
        if (card.number() != null && !card.number().isBlank()) {
            label = label + " " + card.number();
        }
        return label;
    }
}
