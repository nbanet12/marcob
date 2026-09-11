package com.objet.jewelry.support;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import java.util.UUID;
import org.junit.jupiter.api.Test;

class CustomRequestDtoTest {

    @Test
    void customerViewHidesQuoteAndNotes() {
        CustomRequestEntity entity = new CustomRequestEntity(UUID.randomUUID(), "반지", "14k");
        entity.setAdminNote("내부 메모");
        entity.setQuoteAmount(450_000L);
        entity.setEtaNote("3주");

        CustomRequestDto dto = CustomRequestDto.from(entity, null, false);

        assertEquals("SUBMITTED", dto.status());
        assertNull(dto.adminNote());
        assertNull(dto.quoteAmount());
        assertNull(dto.etaNote());
    }

    @Test
    void adminViewKeepsQuote() {
        CustomRequestEntity entity = new CustomRequestEntity(UUID.randomUUID(), "반지", "14k");
        entity.setQuoteAmount(450_000L);
        CustomRequestDto dto = CustomRequestDto.from(entity, null, true);
        assertEquals(450_000L, dto.quoteAmount());
    }
}
