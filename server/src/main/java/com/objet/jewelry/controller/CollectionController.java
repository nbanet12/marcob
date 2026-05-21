package com.objet.jewelry.controller;

import com.objet.jewelry.model.CollectionEntry;
import com.objet.jewelry.service.CatalogService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/collections")
public class CollectionController {

    private final CatalogService catalogService;

    public CollectionController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping
    public List<CollectionEntry> list() {
        return catalogService.findAllCollections();
    }

    @GetMapping("/{id}")
    public CollectionEntry get(@PathVariable String id) {
        return catalogService.findCollection(id);
    }
}
