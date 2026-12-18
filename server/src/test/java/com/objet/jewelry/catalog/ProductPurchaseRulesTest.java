package com.objet.jewelry.catalog;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

class ProductPurchaseRulesTest {

    private static ProductEntity visibleProduct() {
        ProductEntity product = ProductEntity.create("halo");
        product.setName("Halo");
        product.setVisible(true);
        return product;
    }

    @Test
    void visibleWithoutPublishAtIsPurchasable() {
        assertTrue(ProductPurchaseRules.canPurchase(visibleProduct(), Instant.now()));
    }

    @Test
    void adminOnlyIsHiddenFromShoppers() {
        ProductEntity product = visibleProduct();
        product.setAdminOnly(true);
        assertFalse(ProductPurchaseRules.canPurchase(product, Instant.now()));
    }

    @Test
    void hiddenIsNotPurchasable() {
        ProductEntity product = visibleProduct();
        product.setVisible(false);
        assertFalse(ProductPurchaseRules.canPurchase(product, Instant.now()));
    }

    @Test
    void unpublishedIsNotPurchasableEvenWithPreview() {
        Instant now = Instant.parse("2026-09-10T00:00:00Z");
        ProductEntity product = visibleProduct();
        product.setPublishAt(now.plus(1, ChronoUnit.DAYS));
        product.setShowBeforeOpen(true);
        assertFalse(ProductPurchaseRules.canPurchase(product, now));
    }

    @Test
    void preOrderOutsideWindowIsNotPurchasable() {
        Instant now = Instant.parse("2026-09-10T12:00:00Z");
        ProductEntity product = visibleProduct();
        product.setPreOrder(true);
        product.setPreOrderStartAt(now.minus(2, ChronoUnit.DAYS));
        product.setPreOrderEndAt(now.minus(1, ChronoUnit.HOURS));
        assertFalse(ProductPurchaseRules.canPurchase(product, now));
    }

    @Test
    void preOrderInWindowIsPurchasable() {
        Instant now = Instant.parse("2026-09-10T12:00:00Z");
        ProductEntity product = visibleProduct();
        product.setPreOrder(true);
        product.setPreOrderStartAt(now.minus(1, ChronoUnit.HOURS));
        product.setPreOrderEndAt(now.plus(1, ChronoUnit.HOURS));
        assertTrue(ProductPurchaseRules.canPurchase(product, now));
    }

    @Test
    void stockRejectsOverQuantity() {
        ProductEntity product = visibleProduct();
        product.getSizes().add(new ProductSizeEmbeddable("M", 2));
        assertDoesNotThrow(() -> ProductPurchaseRules.requireStock(product, "M", 2));
        assertThrows(ResponseStatusException.class, () -> ProductPurchaseRules.requireStock(product, "M", 3));
    }
}
