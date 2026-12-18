package com.objet.jewelry.catalog;

import com.objet.jewelry.auth.AuthUserPrincipal;
import com.objet.jewelry.auth.UserRole;
import java.time.Instant;
import java.util.Optional;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.server.ResponseStatusException;

/** 고객 화면 `canPurchase`와 같은 구매 가능·재고 규칙. */
public final class ProductPurchaseRules {

    private ProductPurchaseRules() {
    }

    private static boolean currentUserIsAdmin() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof AuthUserPrincipal principal) {
            return principal.user().role() == UserRole.ADMIN;
        }
        return false;
    }

    public static boolean isPublished(ProductEntity product, Instant now) {
        Instant at = product.getPublishAt();
        return at == null || !at.isAfter(now);
    }

    public static boolean isPreOrderActive(ProductEntity product, Instant now) {
        if (!product.isPreOrder()) {
            return false;
        }
        Instant start = product.getPreOrderStartAt();
        Instant end = product.getPreOrderEndAt();
        if (start == null || end == null) {
            return false;
        }
        return !now.isBefore(start) && !now.isAfter(end);
    }

    public static boolean canPurchase(ProductEntity product, Instant now) {
        if (product == null || !product.isVisible()) {
            return false;
        }
        if (product.isAdminOnly()) {
            return currentUserIsAdmin();
        }
        if (product.isPreOrder()) {
            return isPreOrderActive(product, now);
        }
        return isPublished(product, now);
    }

    public static void requirePurchasable(ProductEntity product) {
        requirePurchasable(product, Instant.now());
    }

    public static void requirePurchasable(ProductEntity product, Instant now) {
        if (!canPurchase(product, now)) {
            String name = product == null || product.getName() == null ? "상품" : product.getName();
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "지금은 구매할 수 없는 상품입니다: " + name);
        }
    }

    public static Optional<ProductSizeEmbeddable> findSize(ProductEntity product, String sizeLabel) {
        String target = sizeLabel == null ? "" : sizeLabel.trim();
        return product.getSizes().stream()
                .filter(sz -> sz.getLabel() != null && sz.getLabel().trim().equalsIgnoreCase(target))
                .findFirst();
    }

    public static void requireStock(ProductEntity product, String sizeLabel, int quantity) {
        if (quantity < 1 || quantity > 1_000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "수량은 1~1,000개여야 합니다.");
        }
        if (product.getSizes().isEmpty()) {
            return;
        }
        ProductSizeEmbeddable size = findSize(product, sizeLabel)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "선택한 사이즈를 찾을 수 없습니다: " + product.getName() + " (" + sizeLabel + ")"
                ));
        if (!size.isUnlimited() && size.getQuantity() < quantity) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "재고가 부족합니다: " + product.getName() + " (" + size.getLabel() + ")"
            );
        }
    }
}
