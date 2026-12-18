package com.objet.jewelry.catalog;

import com.objet.jewelry.model.Product;
import com.objet.jewelry.model.ProductImage;
import com.objet.jewelry.model.ProductSize;
import java.util.List;

public final class ProductMapper {

    private ProductMapper() {
    }

    public static Product toDto(ProductEntity entity) {
        List<ProductImage> images = entity.getImages().stream()
                .filter(img -> img.getUrl() != null && !img.getUrl().isBlank())
                .map(img -> new ProductImage(img.getUrl(), img.getRatio(), img.getLabel(), img.getRole(), img.getThumbUrl()))
                .toList();

        List<ProductSize> sizes = entity.getSizes().stream()
                .filter(sz -> sz.getLabel() != null && !sz.getLabel().isBlank())
                .map(sz -> new ProductSize(sz.getLabel(), sz.getQuantity(), sz.getAdditionalPrice(), sz.isUnlimited()))
                .toList();

        String primary = entity.primaryImageUrl();

        return new Product(
                entity.getIdx(),
                entity.getId(),
                entity.getName(),
                entity.getRef(),
                entity.getPrice(),
                entity.getTone(),
                entity.getKind(),
                entity.getCat(),
                entity.getMat(),
                entity.getEdition(),
                entity.getStockNew(),
                sizes,
                images,
                primary,
                entity.isVisible(),
                entity.getPublishAt(),
                entity.isPublishedNow(),
                entity.isPreOrder(),
                entity.getPreOrderStartAt(),
                entity.getPreOrderEndAt(),
                entity.isPreOrderWindowOpen(),
                entity.isShowBeforeOpen(),
                entity.getSortOrder(),
                entity.getWeightNote(),
                entity.getOriginCountry(),
                entity.getManufacturer(),
                entity.getWearCaution(),
                entity.getGemGrade(),
                entity.getWarrantyNote(),
                entity.getQualityGuarantee(),
                entity.getMaterials().stream().map(o -> new com.objet.jewelry.model.ProductOption(o.getLabel(), o.getAdditionalPrice())).toList(),
                entity.getGemstones().stream().map(o -> new com.objet.jewelry.model.ProductOption(o.getLabel(), o.getAdditionalPrice())).toList(),
                entity.isEngravingEnabled(),
                entity.isAdminOnly()
        );
    }

    public static void apply(ProductEntity entity, ProductUpsertRequest request) {
        ProductOptions.validateBasePrice(request.price());
        if (request.materials() != null) entity.setMaterials(ProductOptions.mapOptions(request.materials()));
        if (request.gemstones() != null) entity.setGemstones(ProductOptions.mapOptions(request.gemstones()));
        entity.setName(request.name());
        entity.setRef(request.ref());
        entity.setPrice(request.price());
        entity.setTone(request.tone());
        entity.setKind(request.kind());
        entity.setCat(request.cat());
        entity.setMat(request.mat());
        entity.setEdition(request.edition() != null ? request.edition() : "");
        entity.setStockNew(request.stockNew());
        entity.setVisible(request.visible() == null || request.visible());
        entity.setPublishAt(request.publishAt());
        entity.setPreOrder(request.preOrder() != null && request.preOrder());
        entity.setPreOrderStartAt(request.preOrderStartAt());
        entity.setPreOrderEndAt(request.preOrderEndAt());
        entity.setShowBeforeOpen(request.showBeforeOpen() != null && request.showBeforeOpen());
        entity.setEngravingEnabled(request.engravingEnabled() != null && request.engravingEnabled());
        entity.setAdminOnly(request.adminOnly() != null && request.adminOnly());
        if (request.sortOrder() != null) {
            entity.setSortOrder(request.sortOrder());
        }
        entity.setWeightNote(trimToNull(request.weightNote()));
        entity.setOriginCountry(trimToNull(request.originCountry()));
        entity.setManufacturer(trimToNull(request.manufacturer()));
        entity.setWearCaution(trimToNull(request.wearCaution()));
        entity.setGemGrade(trimToNull(request.gemGrade()));
        entity.setWarrantyNote(trimToNull(request.warrantyNote()));
        entity.setQualityGuarantee(trimToNull(request.qualityGuarantee()));

        if (request.images() != null) {
            List<ProductImageEmbeddable> mapped = request.images().stream()
                    .filter(img -> img.url() != null && !img.url().isBlank())
                    .map(img -> new ProductImageEmbeddable(img.url(), img.ratio(), img.label(), img.role(), img.thumbUrl()))
                    .toList();
            List<ProductImageEmbeddable> gallery = mapped.stream().filter(img -> !img.isDetail()).toList();
            List<ProductImageEmbeddable> details = mapped.stream().filter(ProductImageEmbeddable::isDetail).toList();
            List<ProductImageEmbeddable> ordered = new java.util.ArrayList<>(gallery.size() + details.size());
            ordered.addAll(gallery);
            ordered.addAll(details);
            entity.setImages(ordered);
            if (!gallery.isEmpty()) {
                entity.setImageUrl(gallery.get(0).getUrl());
            } else if (request.imageUrl() != null) {
                entity.setImageUrl(request.imageUrl());
            }
        } else if (request.imageUrl() != null) {
            entity.setImageUrl(request.imageUrl());
        }

        if (request.sizes() != null) {
            entity.setSizes(ProductOptions.mapSizes(request.sizes()));
        }
        entity.touch();
    }

    private static String trimToNull(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }
}
