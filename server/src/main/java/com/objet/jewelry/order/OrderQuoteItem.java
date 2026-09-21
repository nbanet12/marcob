package com.objet.jewelry.order;

public record OrderQuoteItem(Long productIdx, String productName, String size, String material, String gemstone,
                             String engraving, int quantity, long price, long lineTotal) {}
