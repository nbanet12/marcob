package com.objet.jewelry.controller;

import com.objet.jewelry.catalog.PlacementEntry;
import com.objet.jewelry.service.CatalogService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/placements")
public class PlacementController {

    private final CatalogService catalogService;

    public PlacementController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping
    public List<PlacementEntry> list(@RequestParam String page) {
        return catalogService.findPlacements(page);
    }
}
