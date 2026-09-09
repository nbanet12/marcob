package com.objet.jewelry.catalog;

import jakarta.validation.constraints.NotBlank;
import java.util.List;

public record CollectionUpsertRequest(
        @NotBlank String n,
        @NotBlank String year,
        @NotBlank String season,
        @NotBlank String title,
        Integer pieces,
        String tone,
        String kind,
        List<String> palette,
        String status,
        String sub,
        String tagline,
        String note,
        String focus,
        List<CollectionHighlight> highlights,
        List<CollectionMood> mood,
        Integer sortOrder,
        Boolean visible,
        List<String> products
) {
}
