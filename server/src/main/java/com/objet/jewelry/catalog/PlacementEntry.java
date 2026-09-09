package com.objet.jewelry.catalog;

public record PlacementEntry(String layer, String productId, int sortOrder) {

    public static PlacementEntry from(DisplayPlacementEntity entity) {
        return new PlacementEntry(entity.getLayer(), entity.getProductId(), entity.getSortOrder());
    }
}
