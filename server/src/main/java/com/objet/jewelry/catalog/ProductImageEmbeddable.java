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

    @Column(nullable = false, length = 16)
    private String role = "gallery";

    @Column(length = 1024)
    private String thumbUrl;

    protected ProductImageEmbeddable() {
    }

    public ProductImageEmbeddable(String url, String ratio, String label) {
        this(url, ratio, label, "gallery");
    }

    public ProductImageEmbeddable(String url, String ratio, String label, String role) {
        this(url, ratio, label, role, null);
    }

    public ProductImageEmbeddable(String url, String ratio, String label, String role, String thumbUrl) {
        this.url = url;
        this.ratio = ratio == null || ratio.isBlank() ? "auto" : ratio;
        this.label = label == null ? "" : label;
        this.role = role == null || role.isBlank() ? "gallery" : role;
        this.thumbUrl = thumbUrl == null || thumbUrl.isBlank() ? null : thumbUrl;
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

    public String getRole() {
        return role;
    }

    public String getThumbUrl() {
        return thumbUrl;
    }

    public boolean isDetail() {
        return "detail".equalsIgnoreCase(role);
    }
}
