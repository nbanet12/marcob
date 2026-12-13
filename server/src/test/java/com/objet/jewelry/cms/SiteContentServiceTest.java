package com.objet.jewelry.cms;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

class SiteContentServiceTest {
    private final ObjectMapper mapper = new ObjectMapper();
    private final SiteContentRepository repository = mock(SiteContentRepository.class);
    private final Map<String, SiteContentEntity> records = new HashMap<>();
    private final SiteContentService service = new SiteContentService(repository, mapper);

    @BeforeEach
    void repository() {
        when(repository.findById(any())).thenAnswer(call -> Optional.ofNullable(records.get(call.getArgument(0))));
        when(repository.save(any())).thenAnswer(call -> call.getArgument(0));
    }

    @Test
    void customPageIsClosedByDefaultAndOldNewsletterFlagCannotReenableIt() throws Exception {
        assertEquals(404, assertThrows(ResponseStatusException.class, service::requireCustomPageEnabled).getStatusCode().value());
        records.put("settings", new SiteContentEntity("settings", "{\"footerNewsletterEnabled\":true}"));
        assertFalse(service.get("settings").path("customPageEnabled").asBoolean());
        assertFalse(service.get("settings").path("footerNewsletterEnabled").asBoolean());
        assertEquals("뎅 마시 (Den Marshi)", service.get("settings").path("legalName").asText());
        assertEquals("222-11-93177", service.get("settings").path("businessNumber").asText());
        assertEquals("2026-경기양주-2948", service.get("settings").path("mailOrderNumber").asText());
        assertThrows(ResponseStatusException.class, service::requireCustomPageEnabled);
    }

    @Test
    void adminCanOpenAndCloseCustomRequestsWithExplicitBoolean() throws Exception {
        records.put("settings", new SiteContentEntity("settings", "{}"));
        service.put("settings", mapper.readTree("{\"customPageEnabled\":true}"));
        assertDoesNotThrow(service::requireCustomPageEnabled);
        service.put("settings", mapper.readTree("{\"customPageEnabled\":false}"));
        assertThrows(ResponseStatusException.class, service::requireCustomPageEnabled);
        assertThrows(ResponseStatusException.class, () -> service.put("settings", mapper.readTree("{\"customPageEnabled\":\"true\"}")));
    }

    @Test
    void appearanceAcceptsSupportedValuesAndRejectsCssAndOutOfRangeNumbers() throws Exception {
        assertEquals("#F5EFE0", service.get("appearance").path("bgColor").asText());
        assertDoesNotThrow(() -> service.put("appearance", mapper.readTree(SiteContentDefaults.APPEARANCE)));
        assertThrows(ResponseStatusException.class, () -> service.put("appearance", mapper.readTree("{\"bgColor\":\"url(https://example.com)\"}")));
        assertThrows(ResponseStatusException.class, () -> service.put("appearance", mapper.readTree("{\"shopCols\":999}")));
        assertThrows(ResponseStatusException.class, () -> service.put("appearance", mapper.readTree("{\"liveImages\":\"true\"}")));
        assertThrows(ResponseStatusException.class, () -> service.put("appearance", mapper.readTree("{\"unknown\":true}")));
        assertDoesNotThrow(() -> service.put("appearance", mapper.readTree("{\"savedMainStyle\":null}")));
        var saved = service.put("appearance", mapper.readTree("{\"savedMainStyle\":{\"bgColor\":\"#112233\",\"gridLayout\":\"editorial\"}}"));
        assertEquals("#112233", saved.path("savedMainStyle").path("bgColor").asText());
        assertThrows(ResponseStatusException.class, () -> service.put("appearance", mapper.readTree("{\"savedMainStyle\":{\"bgColor\":\"red\"}}")));
        assertThrows(ResponseStatusException.class, () -> service.put("appearance", mapper.readTree("{\"savedMainStyle\":{\"savedMainStyle\":null}}")));
        assertDoesNotThrow(() -> service.put("settings", mapper.readTree("{\"homeNewVisible\":true}")));
        assertThrows(ResponseStatusException.class, () -> service.put("settings", mapper.readTree("{\"homeNewVisible\":\"yes\"}")));
        assertDoesNotThrow(() -> service.put("silver", mapper.readTree(SiteContentDefaults.SILVER)));
    }
}
