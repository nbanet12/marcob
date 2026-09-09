package com.objet.jewelry.wishlist;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WishlistRepository extends JpaRepository<WishlistItemEntity, UUID> {

    List<WishlistItemEntity> findAllByUserIdOrderByCreatedAtDesc(UUID userId);

    Optional<WishlistItemEntity> findByUserIdAndProductId(UUID userId, String productId);

    void deleteAllByUserId(UUID userId);
}
