package com.objet.jewelry.catalog;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

@Embeddable
public class ProductSizeEmbeddable {

    @Column(name = "size_label", nullable = false, length = 32)
    private String label;

    @Column(nullable = false)
    private int quantity = 0;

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
