package com.objet.jewelry.controller;

import com.objet.jewelry.catalog.ProductRepository;
import com.objet.jewelry.model.Product;
import com.objet.jewelry.service.CatalogService;
import com.objet.jewelry.storage.ProductImageStorageService;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.bind.annotation.DeleteMapping;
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

    private final ProductImageStorageService storage;
    private final CatalogService catalogService;
    private final ProductRepository products;

    public AdminUploadController(
            ProductImageStorageService storage,
            CatalogService catalogService,
            ProductRepository products
    ) {
        this.storage = storage;
        this.catalogService = catalogService;
        this.products = products;
    }

    @PostMapping("/content-image")
    public Map<String, String> uploadContentImage(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "slot", defaultValue = "home") String slot
    ) {
        return Map.of("imageUrl", storage.uploadContentImage(slot, file), "slot", slot);
    }

    @PostMapping("/product-image/{idx}")
    public Map<String, Object> uploadProductImage(
            @PathVariable long idx,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "slot", required = false) Integer slot,
            @RequestParam(value = "role", defaultValue = "gallery") String role,
            @RequestParam(value = "ratio", defaultValue = "auto") String ratio,
            @RequestParam(value = "label", defaultValue = "") String label,
            @RequestParam(value = "thumb", required = false) MultipartFile thumb
    ) {
        var entity = products.findByIdx(idx).orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "상품이 없습니다. 이미지 업로드 전에 상품을 먼저 저장하세요."
        ));

        String resolvedRole = role;
        if (slot != null && (role == null || role.isBlank() || "gallery".equals(role)) && slot > 0) {
            resolvedRole = "detail";
        }

        String url = storage.uploadProductImage(entity.getId(), file, resolvedRole);
        String thumbUrl = thumb == null || thumb.isEmpty() ? "" : storage.uploadProductImage(entity.getId(), thumb, "card");
        Product product = catalogService.addProductImage(idx, url, resolvedRole, ratio, label, thumbUrl);
        return Map.of("imageUrl", url, "role", resolvedRole, "product", product);
    }

    @DeleteMapping("/product-image/{idx}")
    public Map<String, Object> deleteProductImage(
            @PathVariable long idx,
            @RequestParam("url") String url
    ) {
        var entity = products.findByIdx(idx).orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "상품이 없습니다."
        ));
        entity.getImages().stream()
                .filter(img -> url.equals(img.getUrl()))
                .map(img -> img.getThumbUrl())
                .filter(thumbUrl -> thumbUrl != null && !thumbUrl.isBlank())
                .forEach(thumbUrl -> {
                    try {
                        storage.deleteByPublicUrl(thumbUrl);
                    } catch (ResponseStatusException ignored) {
                        // 작은 이미지가 없어도 상품 이미지 삭제는 계속한다.
                    }
                });
        try {
            storage.deleteByPublicUrl(url);
        } catch (ResponseStatusException ex) {
            if (ex.getStatusCode() != HttpStatus.BAD_REQUEST) {
                throw ex;
            }
        }
        Product product = catalogService.removeProductImage(idx, url);
        return Map.of("ok", true, "product", product);
    }
}
