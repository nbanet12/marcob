package com.objet.jewelry.payment;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

class TossWebhookPayloadTest {

    private final ObjectMapper mapper = new ObjectMapper();

    @Test
    void readsNestedPaymentFields() throws Exception {
        var body = mapper.readTree("""
                {
                  "eventType": "PAYMENT_STATUS_CHANGED",
                  "data": {
                    "paymentKey": "pay_1",
                    "orderId": "RSV-1",
                    "status": "DONE"
                  }
                }
                """);
        assertEquals("PAYMENT_STATUS_CHANGED", TossWebhookPayload.eventType(body));
        assertEquals("pay_1", TossWebhookPayload.paymentKey(body));
        assertEquals("RSV-1", TossWebhookPayload.orderId(body));
        assertEquals("DONE", TossWebhookPayload.status(body));
    }

    @Test
    void missingFieldsAreNull() throws Exception {
        var body = mapper.readTree("{\"eventType\":\"PING\"}");
        assertNull(TossWebhookPayload.paymentKey(body));
        assertNull(TossWebhookPayload.orderId(body));
    }
}
