package com.objet.jewelry.controller;

import com.objet.jewelry.catalog.CollectionUpsertRequest;
import com.objet.jewelry.model.CollectionEntry;
import com.objet.jewelry.service.CatalogService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/collections")
@PreAuthorize("hasRole('ADMIN')")
public class AdminCollectionController {

    private final CatalogService catalogService;

    public AdminCollectionController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping
    public List<CollectionEntry> list() {
        return catalogService.findAllCollectionsAdmin();
    }

    @GetMapping("/{id}")
    public CollectionEntry get(@PathVariable String id) {
        return catalogService.findCollectionAdmin(id);
    }

    @PostMapping("/{id}")
    public CollectionEntry create(@PathVariable String id, @Valid @RequestBody CollectionUpsertRequest request) {
        return catalogService.createCollection(id, request);
    }

    @PutMapping("/{id}")
    public CollectionEntry update(@PathVariable String id, @Valid @RequestBody CollectionUpsertRequest request) {
        return catalogService.updateCollection(id, request);
    }

    @DeleteMapping("/{id}")
    public Map<String, Boolean> delete(@PathVariable String id) {
        catalogService.deleteCollection(id);
        return Map.of("ok", true);
    }
}
