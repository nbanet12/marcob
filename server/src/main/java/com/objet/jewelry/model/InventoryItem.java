package com.objet.jewelry.model;

import java.util.List;

public record InventoryItem(
        Long idx,
        String id,
        String name,
        String ref,
        boolean visible,
        List<ProductSize> sizes
) {
}
