package com.objet.jewelry.shop;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.UUID;
import org.junit.jupiter.api.Test;

class ShopActorTest {

    @Test
    void memberCustomerKeyIsStableUuid() {
        UUID id = UUID.fromString("11111111-1111-1111-1111-111111111111");
        assertEquals("11111111111111111111111111111111", ShopActor.member(id, "guest").tossCustomerKey());
    }

    @Test
    void guestCustomerKeyIsStableAndFitsTossLimit() {
        ShopActor actor = ShopActor.guest("guest-test-key-abcdefghijklmnopqrstuv");
        String key = actor.tossCustomerKey();
        assertTrue(key.startsWith("g"));
        assertEquals(33, key.length());
        assertEquals(key, ShopActor.guest("guest-test-key-abcdefghijklmnopqrstuv").tossCustomerKey());
    }
}
