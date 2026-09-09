package com.objet.jewelry.wishlist;

import com.objet.jewelry.model.Product;
import java.time.Instant;
import java.util.UUID;

public record WishlistItemDto(UUID id, Product product, Instant createdAt) {
}
