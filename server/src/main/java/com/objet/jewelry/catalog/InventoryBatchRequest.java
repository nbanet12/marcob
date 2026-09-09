package com.objet.jewelry.catalog;

import java.util.List;

public record InventoryBatchRequest(List<InventoryBatchItem> items) {
}
