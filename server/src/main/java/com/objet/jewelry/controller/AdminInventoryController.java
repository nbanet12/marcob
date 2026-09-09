package com.objet.jewelry.controller;

import com.objet.jewelry.catalog.InventoryBatchRequest;
import com.objet.jewelry.catalog.InventoryUpdateRequest;
import com.objet.jewelry.model.InventoryItem;
import com.objet.jewelry.service.CatalogService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/inventory")
@PreAuthorize("hasRole('ADMIN')")
public class AdminInventoryController {

    private final CatalogService catalogService;

    public AdminInventoryController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping
    public List<InventoryItem> list() {
        return catalogService.findAllInventory();
    }

    @PutMapping("/{idx}")
    public InventoryItem update(@PathVariable long idx, @Valid @RequestBody InventoryUpdateRequest request) {
        return catalogService.updateInventory(idx, request);
    }

    @PutMapping
    public List<InventoryItem> updateBatch(@Valid @RequestBody InventoryBatchRequest request) {
        return catalogService.updateInventoryBatch(request);
    }
}
