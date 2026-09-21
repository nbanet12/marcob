package com.objet.jewelry.catalog;

import com.objet.jewelry.model.ProductOption;
import com.objet.jewelry.model.ProductSize;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

/** All payable amounts come from current catalog data, never client prices. */
public final class ProductOptions {
    private ProductOptions() {}
    private static ResponseStatusException invalid(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }
    public static void validateBasePrice(long amount) {
        if (amount < 0 || amount > 1_000_000_000L) throw invalid("금액은 0~1,000,000,000원이어야 합니다.");
    }
    private static String label(String raw, int max, Set<String> seen) {
        String value = raw == null ? "" : raw.trim();
        if (value.isEmpty() || value.length() > max || !seen.add(value.toLowerCase(Locale.ROOT))) {
            throw invalid("옵션 이름은 비어 있거나 중복될 수 없고 최대 " + max + "자입니다.");
        }
        return value;
    }
    public static List<ProductOptionEmbeddable> mapOptions(List<ProductOption> rows) {
        if (rows.size() > 100) throw invalid("옵션은 종류별 최대 100개입니다.");
        Set<String> seen = new HashSet<>();
        return rows.stream().map(row -> {
            if (row == null) throw invalid("옵션을 확인해 주세요.");
            validateBasePrice(row.additionalPrice());
            return new ProductOptionEmbeddable(label(row.label(), 120, seen), row.additionalPrice());
        }).toList();
    }
    public static List<ProductSizeEmbeddable> mapSizes(List<ProductSize> rows) {
        if (rows.isEmpty() || rows.size() > 100) throw invalid("사이즈는 1~100개를 입력해 주세요.");
        Set<String> seen = new HashSet<>();
        return rows.stream().map(row -> {
            if (row == null || row.quantity() < 0) throw invalid("재고는 0 이상이어야 합니다.");
            validateBasePrice(row.additionalPrice());
            return new ProductSizeEmbeddable(label(row.label(), 32, seen), row.quantity(), row.additionalPrice(), row.unlimited());
        }).toList();
    }
    private static ProductOptionEmbeddable select(List<ProductOptionEmbeddable> options, String raw, String kind) {
        String value = raw == null ? "" : raw.trim();
        if (options.isEmpty()) {
            if (!value.isEmpty()) throw invalid("사용할 수 없는 " + kind + " 옵션입니다.");
            return null;
        }
        return options.stream().filter(o -> o.getLabel().equalsIgnoreCase(value)).findFirst()
                .orElseThrow(() -> invalid(kind + " 옵션을 선택해 주세요."));
    }
    public record Selection(String size, String material, String gemstone, long basePrice,
                            long materialPrice, long sizePrice, long gemstonePrice, boolean unlimited) {
        public long unitPrice() { return Math.addExact(basePrice, Math.addExact(materialPrice, Math.addExact(sizePrice, gemstonePrice))); }
    }
    public static Selection resolve(ProductEntity product, String rawSize, String rawMaterial, String rawGemstone) {
        ProductOptionEmbeddable material = select(product.getMaterials(), rawMaterial, "재질");
        ProductOptionEmbeddable gemstone = select(product.getGemstones(), rawGemstone, "보석");
        ProductSizeEmbeddable size = product.getSizes().isEmpty() ? null : ProductPurchaseRules.findSize(product, rawSize)
                .orElseThrow(() -> invalid("사이즈를 선택해 주세요."));
        return new Selection(size == null ? null : size.getLabel(), material == null ? null : material.getLabel(),
                gemstone == null ? null : gemstone.getLabel(), product.getPrice(),
                material == null ? 0 : material.getAdditionalPrice(), size == null ? 0 : size.getAdditionalPrice(),
                gemstone == null ? 0 : gemstone.getAdditionalPrice(), size == null || size.isUnlimited());
    }
}
