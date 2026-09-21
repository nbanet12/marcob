package com.objet.jewelry.catalog;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

@Embeddable
public class ProductSizeEmbeddable {

    @Column(name = "size_label", nullable = false, length = 32)
    private String label;

    @Column(nullable = false)
    private int quantity = 0;

    @Column(nullable = false, columnDefinition = "bigint default 0")
    private long additionalPrice;

    @Column(nullable = false, columnDefinition = "boolean default false")
    private boolean unlimited;

    public long getAdditionalPrice() { return additionalPrice; }
    public boolean isUnlimited() { return unlimited; }

    public ProductSizeEmbeddable(String label, int quantity, long additionalPrice, boolean unlimited) {
        this(label, quantity);
        this.additionalPrice = additionalPrice;
        this.unlimited = unlimited;
    }

    protected ProductSizeEmbeddable() {
    }

    public ProductSizeEmbeddable(String label, int quantity) {
        this.label = label;
        this.quantity = Math.max(0, quantity);
    }

    public String getLabel() {
        return label;
    }

    public void setLabel(String label) {
        this.label = label;
    }

    public int getQuantity() {
        return quantity;
    }

    public void setQuantity(int quantity) {
        this.quantity = Math.max(0, quantity);
    }
}
