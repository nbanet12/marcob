package com.objet.jewelry.order;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class CarrierTrackingTest {

    @Test
    void buildsCjUrl() {
        String url = CarrierTracking.trackingUrl("CJ대한통운", "123456789012");
        assertTrue(url.contains("cjlogistics"));
        assertTrue(url.contains("123456789012"));
    }

    @Test
    void acceptsKoreanAliases() {
        assertEquals("한진택배", CarrierTracking.label("hanjin"));
        assertEquals("우체국택배", CarrierTracking.label("우체국"));
    }

    @Test
    void blankTrackingHasNoUrl() {
        assertNull(CarrierTracking.trackingUrl("CJ", "  "));
    }
}
