package com.objet.jewelry.model;

public record ProductImage(String url, String ratio, String label, String role, String thumbUrl) {

    public ProductImage(String url, String ratio, String label, String role) {
        this(url, ratio, label, role, null);
    }

    public ProductImage(String url, String ratio, String label) {
        this(url, ratio, label, "gallery", null);
    }

    public ProductImage {
        if (role == null || role.isBlank()) {
            role = "gallery";
        }
    }

    public boolean isDetail() {
        return "detail".equalsIgnoreCase(role);
    }
}
