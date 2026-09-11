package com.objet.jewelry.payment;

import com.fasterxml.jackson.databind.JsonNode;

public final class TossWebhookPayload {

    private TossWebhookPayload() {
    }

    public static String eventType(JsonNode body) {
        return text(body, "eventType");
    }

    public static JsonNode data(JsonNode body) {
        if (body != null && body.has("data") && body.get("data").isObject()) {
            return body.get("data");
        }
        return body;
    }

    public static String paymentKey(JsonNode body) {
        return text(data(body), "paymentKey");
    }

    public static String orderId(JsonNode body) {
        return text(data(body), "orderId");
    }

    public static String status(JsonNode body) {
        return text(data(body), "status");
    }

    private static String text(JsonNode node, String field) {
        if (node == null || !node.hasNonNull(field)) {
            return null;
        }
        String value = node.get(field).asText("");
        return value.isBlank() ? null : value.trim();
    }
}
