package com.objet.jewelry.controller;

import com.objet.jewelry.catalog.ProductRepository;
import com.objet.jewelry.model.Product;
import com.objet.jewelry.service.CatalogService;
import com.objet.jewelry.storage.SupabaseStorageService;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/admin/upload")
@PreAuthorize("hasRole('ADMIN')")
public class AdminUploadController {

    private final SupabaseStorageService storage;
    private final CatalogService catalogService;
    private final ProductRepository products;

    public AdminUploadController(
            SupabaseStorageService storage,
            CatalogService catalogService,
            ProductRepository products
    ) {
        this.storage = storage;
        this.catalogService = catalogService;
        this.products = products;
    }

    @PostMapping("/product-image/{idx}")
    public Map<String, Object> uploadProductImage(
            @PathVariable long idx,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "slot", defaultValue = "0") int slot,
            @RequestParam(value = "ratio", defaultValue = "4/5") String ratio,
            @RequestParam(value = "label", defaultValue = "") String label
    ) {
        var entity = products.findByIdx(idx).orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "상품이 없습니다. 이미지 업로드 전에 상품을 먼저 저장하세요."
        ));

        String url = storage.uploadProductImage(entity.getId(), file);
        Product product = catalogService.addProductImage(idx, url, slot, ratio, label);
        return Map.of("imageUrl", url, "slot", slot, "product", product);
    }
}
