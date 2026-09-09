package com.objet.jewelry.model;

public record ProductImage(String url, String ratio, String label, String role) {

    public ProductImage(String url, String ratio, String label) {
        this(url, ratio, label, "gallery");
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
