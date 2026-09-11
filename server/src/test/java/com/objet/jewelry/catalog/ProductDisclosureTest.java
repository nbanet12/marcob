package com.objet.jewelry.catalog;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

class ProductDisclosureTest {

    @Test
    void blankUsesFallback() {
        assertEquals(ProductDisclosure.DEFAULT_WEIGHT, ProductDisclosure.orDefault("  ", ProductDisclosure.DEFAULT_WEIGHT));
        assertEquals(ProductDisclosure.DEFAULT_ORIGIN, ProductDisclosure.orDefault(null, ProductDisclosure.DEFAULT_ORIGIN));
    }

    @Test
    void trimsOverride() {
        assertEquals("18k 4.2g", ProductDisclosure.orDefault("  18k 4.2g ", "fallback"));
    }
}
