package com.objet.jewelry.cms;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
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
            return objectMapper.readTree(entity.getPayload());
        } catch (JsonProcessingException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Invalid site content JSON");
        }
    }

    @Transactional
    public JsonNode put(String id, JsonNode body) {
        requireKnown(id);
        if (body == null || body.isNull()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Body required");
        }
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
        if (!"home".equals(id) && !"story".equals(id) && !"settings".equals(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Unknown content: " + id);
        }
    }
}
