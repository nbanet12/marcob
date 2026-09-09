package com.objet.jewelry.catalog;

import com.objet.jewelry.model.ProductSize;
import java.util.List;

public record InventoryUpdateRequest(
        Boolean visible,
        List<ProductSize> sizes
) {
}
