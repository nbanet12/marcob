package com.objet.jewelry.model;

import java.time.Instant;
import java.util.List;

public record Product(
        Long idx,
        String id,
        String name,
        String ref,
        long price,
        String tone,
        String kind,
        String cat,
        String mat,
        String edition,
        Boolean stockNew,
        List<ProductSize> sizes,
        List<ProductImage> images,
        String imageUrl,
        Boolean visible,
        Instant publishAt,
        Boolean published,
        Boolean preOrder,
        Instant preOrderStartAt,
        Instant preOrderEndAt,
        Boolean preOrderActive,
        Boolean showBeforeOpen,
        int sortOrder,
        String weightNote,
        String originCountry,
        String manufacturer,
        String wearCaution,
        String gemGrade,
        String warrantyNote,
        String qualityGuarantee
) {}
