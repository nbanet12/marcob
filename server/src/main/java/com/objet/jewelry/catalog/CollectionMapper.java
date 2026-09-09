package com.objet.jewelry.catalog;

import com.objet.jewelry.model.CollectionEntry;
import java.util.List;

public final class CollectionMapper {

    private CollectionMapper() {
    }

    public static CollectionEntry toDto(CollectionEntity entity, List<String> productIds) {
        return new CollectionEntry(
                entity.getId(),
                entity.getN(),
                entity.getYear(),
                entity.getSeason(),
                entity.getTitle(),
                entity.getPieces(),
                entity.getTone(),
                entity.getKind(),
                entity.getPalette(),
                entity.getStatus(),
                entity.getSub(),
                productIds,
                entity.getTagline(),
                entity.getNote(),
                entity.getFocus(),
                entity.getHighlights(),
                entity.getMood()
        );
    }

    public static void apply(CollectionEntity entity, CollectionUpsertRequest request) {
        entity.setN(request.n());
        entity.setYear(request.year());
        entity.setSeason(request.season());
        entity.setTitle(request.title());
        entity.setPieces(request.pieces() != null ? request.pieces() : 0);
        entity.setTone(request.tone());
        entity.setKind(request.kind());
        entity.setPalette(request.palette() == null ? java.util.List.of() : request.palette());
        entity.setStatus(request.status());
        entity.setSub(request.sub());
        entity.setTagline(request.tagline());
        entity.setNote(request.note());
        entity.setFocus(request.focus());
        entity.setHighlights(request.highlights());
        entity.setMood(request.mood());
        entity.setSortOrder(request.sortOrder() != null ? request.sortOrder() : 0);
        entity.setVisible(request.visible() == null || request.visible());
        entity.touch();
    }
}
