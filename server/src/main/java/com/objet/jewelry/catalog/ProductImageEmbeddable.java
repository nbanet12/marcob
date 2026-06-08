package com.objet.jewelry.catalog;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

@Embeddable
public class ProductImageEmbeddable {

    @Column(nullable = false, length = 1024)
    private String url;

    @Column(length = 16)
    private String ratio = "4/5";

    @Column(length = 64)
    private String label;

    protected ProductImageEmbeddable() {
    }

    public ProductImageEmbeddable(String url, String ratio, String label) {
        this.url = url;
        this.ratio = ratio == null || ratio.isBlank() ? "4/5" : ratio;
        this.label = label == null ? "" : label;
    }

    public String getUrl() {
        return url;
    }

    public String getRatio() {
        return ratio;
    }

    public String getLabel() {
        return label;
    }
}
