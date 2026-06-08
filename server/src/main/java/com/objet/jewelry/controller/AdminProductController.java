package com.objet.jewelry.controller;

import com.objet.jewelry.catalog.ProductUpsertRequest;
import com.objet.jewelry.model.Product;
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
@RequestMapping("/api/admin/products")
@PreAuthorize("hasRole('ADMIN')")
public class AdminProductController {

    private final CatalogService catalogService;

    public AdminProductController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping
    public List<Product> list() {
        return catalogService.findAllProductsAdmin();
    }

    @GetMapping("/{idx}")
    public Product get(@PathVariable long idx) {
        return catalogService.findProductAdmin(idx);
    }

    @PostMapping
    public Product create(@Valid @RequestBody ProductUpsertRequest request) {
        return catalogService.createProduct(request);
    }

    @PutMapping("/{idx}")
    public Product update(@PathVariable long idx, @Valid @RequestBody ProductUpsertRequest request) {
        return catalogService.updateProduct(idx, request);
    }

    @DeleteMapping("/{idx}")
    public Map<String, Boolean> delete(@PathVariable long idx) {
        catalogService.deleteProduct(idx);
        return Map.of("ok", true);
    }
}
