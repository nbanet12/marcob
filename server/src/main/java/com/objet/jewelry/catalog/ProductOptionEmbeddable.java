package com.objet.jewelry.catalog;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

@Embeddable
public class ProductOptionEmbeddable {
    @Column(nullable = false, length = 120)
    private String label;
    @Column(nullable = false)
    private long additionalPrice;
    protected ProductOptionEmbeddable() {}
    public ProductOptionEmbeddable(String label, long additionalPrice) {
        this.label = label;
        this.additionalPrice = additionalPrice;
    }
    public String getLabel() { return label; }
    public long getAdditionalPrice() { return additionalPrice; }
}
