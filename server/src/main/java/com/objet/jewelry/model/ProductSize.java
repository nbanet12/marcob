package com.objet.jewelry.model;

public record ProductSize(String label, int quantity, long additionalPrice, boolean unlimited) {
    public ProductSize(String label, int quantity) { this(label, quantity, 0, false); }
}
