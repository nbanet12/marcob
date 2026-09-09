package com.objet.jewelry.controller;

import com.objet.jewelry.catalog.PlacementEntry;
import com.objet.jewelry.catalog.PlacementReplaceRequest;
import com.objet.jewelry.service.CatalogService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/placements")
@PreAuthorize("hasRole('ADMIN')")
public class AdminPlacementController {

    private final CatalogService catalogService;

    public AdminPlacementController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping
    public List<PlacementEntry> list(@RequestParam String page) {
        return catalogService.findPlacements(page);
    }

    @PutMapping
    public List<PlacementEntry> replace(
            @RequestParam String page,
            @Valid @RequestBody PlacementReplaceRequest request
    ) {
        return catalogService.replacePlacements(page, request.items());
    }
}
