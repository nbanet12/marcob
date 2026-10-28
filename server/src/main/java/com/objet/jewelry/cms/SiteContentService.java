package com.objet.jewelry.cms;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import java.util.Set;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class SiteContentService {

    private final SiteContentRepository repository;
    private final ObjectMapper objectMapper;

    public SiteContentService(SiteContentRepository repository, ObjectMapper objectMapper) {
        this.repository = repository;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public JsonNode get(String id) {
        requireKnown(id);
        SiteContentEntity entity = repository.findById(id).orElseGet(() -> {
            SiteContentEntity created = new SiteContentEntity(id, SiteContentDefaults.forId(id));
            return repository.save(created);
        });
        try {
            JsonNode content = objectMapper.readTree(entity.getPayload());
            if ("settings".equals(id) && content instanceof ObjectNode settings) {
                settings.put("footerNewsletterEnabled", false);
                if (!settings.has("customPageEnabled")) settings.put("customPageEnabled", false);
                boolean storefrontChanged = fillStorefrontFlags(settings);
                if (storefrontChanged || fillBlankLegal(settings)) {
                    entity.setPayload(objectMapper.writeValueAsString(settings));
                    repository.save(entity);
                }
            }
            return content;
        } catch (JsonProcessingException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Invalid site content JSON");
        }
    }

    @Transactional
    public JsonNode put(String id, JsonNode body) {
        requireKnown(id);
        if (body == null || !body.isObject()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "JSON object required");
        }
        if ("settings".equals(id)) {
            ObjectNode settings = (ObjectNode) body;
            if (settings.has("customPageEnabled") && !settings.get("customPageEnabled").isBoolean()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "customPageEnabled must be boolean");
            }
            settings.put("footerNewsletterEnabled", false);
            if (!settings.has("customPageEnabled")) settings.put("customPageEnabled", false);
            validateStorefrontFlags(settings);
            fillStorefrontFlags(settings);
        }
        if ("appearance".equals(id)) validateAppearance(body);
        String json;
        try {
            json = objectMapper.writeValueAsString(body);
        } catch (JsonProcessingException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid JSON");
        }
        SiteContentEntity entity = repository.findById(id)
                .orElseGet(() -> new SiteContentEntity(id, json));
        entity.setPayload(json);
        repository.save(entity);
        return body;
    }

    private static void requireKnown(String id) {
        if (!Set.of("home", "story", "settings", "appearance").contains(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Unknown content: " + id);
        }
    }

    @Transactional
    public void requireCustomPageEnabled() {
        if (!get("settings").path("customPageEnabled").asBoolean(false)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "커스텀 제작 페이지는 현재 운영하지 않습니다.");
        }
    }

    private void validateAppearance(JsonNode body) {
        JsonNode defaults;
        try { defaults = objectMapper.readTree(SiteContentDefaults.APPEARANCE); }
        catch (JsonProcessingException e) { throw new IllegalStateException(e); }
        body.fields().forEachRemaining(field -> {
            String key = field.getKey();
            JsonNode value = field.getValue();
            boolean valid = defaults.has(key);
            if (valid && (key.endsWith("Color") || Set.of("heroBgTop", "heroBgBottom", "productCardBg").contains(key))) {
                valid = value.isTextual() && value.asText().matches("#[0-9a-fA-F]{6}");
            } else if (valid && Set.of("revealMotion", "heroHeadlineVisible", "liveImages", "homeFeaturedVisible", "homeCategoriesVisible").contains(key)) {
                valid = value.isBoolean();
            } else if (valid && key.endsWith("Scale")) {
                valid = inRange(value, 50, 200);
            } else if (valid && "shopCols".equals(key)) {
                valid = inRange(value, 1, 6);
            } else if (valid && "pagePadding".equals(key)) {
                valid = inRange(value, 0, 200);
            } else if (valid && "grainIntensity".equals(key)) {
                valid = inRange(value, 0, 150);
            } else if (valid && "lineWeight".equals(key)) {
                valid = inRange(value, 0, 100);
            } else if (valid && "gridLayout".equals(key)) {
                valid = Set.of("aligned", "editorial").contains(value.asText());
            } else if (valid && "navTone".equals(key)) {
                valid = Set.of("transparent", "solid", "dark", "darkHeader").contains(value.asText());
            } else if (valid && "productCardMode".equals(key)) {
                valid = Set.of("tone", "solid").contains(value.asText());
            } else if (valid && "stylePreset".equals(key)) {
                valid = value.isNull() || Set.of("cool", "cool2").contains(value.asText());
            }
            if (!valid) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid appearance field: " + key);
        });
    }

    private static boolean inRange(JsonNode value, int min, int max) {
        return value.isIntegralNumber() && value.canConvertToInt() && value.asInt() >= min && value.asInt() <= max;
    }

    private static final String[] STOREFRONT_FLAGS = {
            "navCollectionsEnabled", "navAtelierEnabled", "navRecommendEnabled", "homeAtelierSectionEnabled"
    };

    private static final String[] SHOP_CATEGORIES = {
            "Rings", "Necklaces", "Earrings", "Bracelets", "Objects"
    };

    private void validateStorefrontFlags(ObjectNode settings) {
        for (String key : STOREFRONT_FLAGS) {
            if (settings.has(key) && !settings.get(key).isBoolean()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, key + " must be boolean");
            }
        }
        JsonNode categories = settings.get("categoryVisibility");
        if (categories == null) return;
        if (!categories.isObject()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "categoryVisibility must be an object");
        }
        for (String name : SHOP_CATEGORIES) {
            JsonNode value = categories.get(name);
            if (value != null && !value.isBoolean()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "categoryVisibility." + name + " must be boolean");
            }
        }
    }

    private boolean fillStorefrontFlags(ObjectNode settings) {
        boolean changed = false;
        for (String key : STOREFRONT_FLAGS) {
            if (!settings.has(key)) {
                settings.put(key, false);
                changed = true;
            }
        }
        JsonNode current = settings.get("categoryVisibility");
        ObjectNode categories = current instanceof ObjectNode object ? object : settings.putObject("categoryVisibility");
        if (!(current instanceof ObjectNode)) changed = true;
        boolean reviewPreset = true;
        for (String name : SHOP_CATEGORIES) {
            JsonNode value = categories.get(name);
            boolean necklacesOnly = "Necklaces".equals(name);
            if (value == null || !value.isBoolean() || value.asBoolean() != necklacesOnly) {
                reviewPreset = false;
                break;
            }
        }
        for (String name : SHOP_CATEGORIES) {
            if (reviewPreset || !categories.has(name) || !categories.get(name).isBoolean()) {
                categories.put(name, true);
                changed = true;
            }
        }
        return changed;
    }

    private boolean fillBlankLegal(ObjectNode settings) {
        JsonNode defaults;
        try {
            defaults = objectMapper.readTree(SiteContentDefaults.SETTINGS);
        } catch (JsonProcessingException e) {
            return false;
        }
        boolean changed = false;
        for (String key : new String[] {
                "legalName", "ceoName", "businessAddress", "businessPhone", "businessNumber", "mailOrderNumber", "asPhone"
        }) {
            String fallback = defaults.path(key).asText("");
            if (fallback.isBlank()) continue;
            JsonNode current = settings.get(key);
            if (current == null || current.asText("").isBlank()) {
                settings.put(key, fallback);
                changed = true;
            }
        }
        return changed;
    }
}
