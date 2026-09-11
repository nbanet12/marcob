package com.objet.jewelry.order;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

class EngravingRulesTest {

    @Test
    void blankBecomesNull() {
        assertNull(EngravingRules.normalize("   "));
        assertNull(EngravingRules.normalize(null));
    }

    @Test
    void acceptsLatinAndTrim() {
        assertEquals("A.B-12", EngravingRules.normalize("  A.B-12 "));
    }

    @Test
    void rejectsHangul() {
        assertThrows(ResponseStatusException.class, () -> EngravingRules.normalize("한글"));
    }
}
