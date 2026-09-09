package com.objet.jewelry.wishlist;

import jakarta.validation.constraints.NotNull;

public record AddWishlistRequest(@NotNull Long productIdx) {
}
