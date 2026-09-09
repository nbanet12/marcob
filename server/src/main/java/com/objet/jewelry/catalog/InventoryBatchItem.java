package com.objet.jewelry.catalog;

import com.objet.jewelry.model.ProductSize;
import java.util.List;

public record InventoryBatchItem(
        Long idx,
        Boolean visible,
        List<ProductSize> sizes
) {
}
