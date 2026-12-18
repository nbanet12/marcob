package com.objet.jewelry.catalog;

import com.objet.jewelry.model.ProductImage;
import com.objet.jewelry.model.ProductSize;
import com.objet.jewelry.model.ProductOption;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.Instant;
import java.util.List;

public record ProductUpsertRequest(
        @NotBlank String name,
        @NotBlank String ref,
        @NotNull @Min(0) Long price,
        @NotBlank String tone,
        @NotBlank String kind,
        @NotBlank String cat,
        @NotBlank String mat,
        String edition,
        Boolean stockNew,
        Boolean visible,
        String imageUrl,
        List<ProductImage> images,
        List<ProductSize> sizes,
        Instant publishAt,
        Boolean preOrder,
        Instant preOrderStartAt,
        Instant preOrderEndAt,
        Boolean showBeforeOpen,
        Integer sortOrder,
        String weightNote,
        String originCountry,
        String manufacturer,
        String wearCaution,
        String gemGrade,
        String warrantyNote,
        String qualityGuarantee,
        List<ProductOption> materials,
        List<ProductOption> gemstones,
        Boolean engravingEnabled,
        Boolean adminOnly
) {
}
