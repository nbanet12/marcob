package com.objet.jewelry.order;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class OrderLookupKeysTest {

    @Test
    void nameIgnoresSpacesAndCase() {
        assertEquals("이환", OrderLookupKeys.nameKey(" 이 환 "));
        assertEquals("leehwan", OrderLookupKeys.nameKey("Lee Hwan"));
    }

    @Test
    void phoneKeepsDigitsOnly() {
        assertEquals("01029707981", OrderLookupKeys.phoneKey("010-2970-7981"));
        assertEquals("01029707981", OrderLookupKeys.phoneKey("010 2970 7981"));
    }

    @Test
    void matchesCustomerOrShippingContact() {
        OrderEntity order = OrderEntity.create("ORD1", null, "guest-key");
        order.setCustomerName("이 환");
        order.setCustomerPhone("010-2970-7981");
        order.setShippingName("받는분");
        order.setShippingPhone("01011112222");
        assertTrue(OrderLookupKeys.nameMatches(order, "이환"));
        assertTrue(OrderLookupKeys.phoneMatches(order, "01029707981"));
        assertTrue(OrderLookupKeys.nameMatches(order, "받는분"));
        assertTrue(OrderLookupKeys.phoneMatches(order, "010-1111-2222"));
        assertFalse(OrderLookupKeys.phoneMatches(order, "010"));
    }
}
