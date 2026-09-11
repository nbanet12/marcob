package com.objet.jewelry.support;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

class CsvEscaperTest {

    @Test
    void plainEmailUnquoted() {
        assertEquals("a@b.com", CsvEscaper.field("a@b.com"));
    }

    @Test
    void quotesCommaAndDoublesQuotes() {
        assertEquals("\"a,b\"", CsvEscaper.field("a,b"));
        assertEquals("\"say \"\"hi\"\"\"", CsvEscaper.field("say \"hi\""));
    }
}
