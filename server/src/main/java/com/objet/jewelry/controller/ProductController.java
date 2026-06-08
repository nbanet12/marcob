package com.objet.jewelry.controller;

import com.objet.jewelry.model.Product;
import com.objet.jewelry.service.CatalogService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final CatalogService catalogService;

    public ProductController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping
    public List<Product> list() {
        return catalogService.findAllProducts();
    }

    @GetMapping("/{idx}")
    public Product get(@PathVariable long idx) {
        return catalogService.findProduct(idx);
    }
}
