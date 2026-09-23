package com.objet.jewelry.cart;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CartRepository extends JpaRepository<CartItemEntity, UUID> {

    List<CartItemEntity> findAllByUserIdOrderByCreatedAtAsc(UUID userId);

    List<CartItemEntity> findAllByGuestKeyOrderByCreatedAtAsc(String guestKey);

    Optional<CartItemEntity> findByUserIdAndProductIdAndSelectionKey(UUID userId, String productId, String selectionKey);

    Optional<CartItemEntity> findByGuestKeyAndProductIdAndSelectionKey(String guestKey, String productId, String selectionKey);

    Optional<CartItemEntity> findByIdAndUserId(UUID id, UUID userId);

    Optional<CartItemEntity> findByIdAndGuestKey(UUID id, String guestKey);

    void deleteAllByUserId(UUID userId);

    void deleteAllByGuestKey(String guestKey);
}
