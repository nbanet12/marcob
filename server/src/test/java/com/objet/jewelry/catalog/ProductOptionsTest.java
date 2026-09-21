package com.objet.jewelry.catalog;

import static org.junit.jupiter.api.Assertions.*;
import com.objet.jewelry.model.ProductOption;
import com.objet.jewelry.model.ProductSize;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

class ProductOptionsTest {
    @Test void addsOnlyServerCatalogSurchargesAndCanonicalizesSelection() {
        ProductEntity product = ProductEntity.create("ring");
        product.setPrice(100_000);
        product.setMaterials(ProductOptions.mapOptions(List.of(new ProductOption("Gold", 90_000))));
        product.setGemstones(ProductOptions.mapOptions(List.of(new ProductOption("Diamond", 30_000))));
        product.setSizes(ProductOptions.mapSizes(List.of(new ProductSize("M", 2, 5_000, false))));
        var selected = ProductOptions.resolve(product, " m ", "gold", "diamond");
        assertEquals(225_000, selected.unitPrice());
        assertEquals("Gold", selected.material());
        assertEquals("M", selected.size());
        assertThrows(ResponseStatusException.class, () -> ProductOptions.resolve(product, "M", "unknown", "Diamond"));
        assertThrows(ResponseStatusException.class, () -> ProductOptions.resolve(product, "M", null, "Diamond"));
    }
    @Test void validatesDuplicateLabelsAndNegativeSurchargesInsteadOfSilentlyDroppingThem() {
        assertThrows(ResponseStatusException.class, () -> ProductOptions.mapOptions(List.of(new ProductOption("Gold", -1))));
        assertThrows(ResponseStatusException.class, () -> ProductOptions.mapOptions(List.of(new ProductOption(" Gold ", 0), new ProductOption("gold", 0))));
        assertThrows(ResponseStatusException.class, () -> ProductOptions.mapSizes(List.of(new ProductSize("M", -1))));
    }
    @Test void unlimitedIsExplicitAndNeverAssumedFrom999() {
        ProductEntity product = ProductEntity.create("ring");
        product.setSizes(ProductOptions.mapSizes(List.of(new ProductSize("One", 0, 0, true))));
        assertDoesNotThrow(() -> ProductPurchaseRules.requireStock(product, "One", 1_000));
        assertTrue(ProductOptions.resolve(product, "One", null, null).unlimited());
        product.setSizes(List.of(new ProductSizeEmbeddable("One", 999)));
        assertThrows(ResponseStatusException.class, () -> ProductPurchaseRules.requireStock(product, "One", 1_000));
    }
}
