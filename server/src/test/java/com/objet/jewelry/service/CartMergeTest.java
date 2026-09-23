package com.objet.jewelry.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.objet.jewelry.cart.CartItemEntity;
import com.objet.jewelry.cart.CartRepository;
import com.objet.jewelry.catalog.ProductRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

class CartMergeTest {

    @Test
    void loginMergesMatchingGuestLineIntoMemberCart() {
        CartRepository carts = org.mockito.Mockito.mock(CartRepository.class);
        CartService service = new CartService(carts, org.mockito.Mockito.mock(ProductRepository.class));
        UUID userId = UUID.randomUUID();
        CartItemEntity guest = new CartItemEntity(null, "guest-key", "ring", "M", 2, "HI");
        guest.setSelection("Gold", "Ruby", "sel-1");
        CartItemEntity member = new CartItemEntity(userId, "ring", "M", 1, "HI");
        member.setSelection("Gold", "Ruby", "sel-1");
        when(carts.findAllByGuestKeyOrderByCreatedAtAsc("guest-key")).thenReturn(List.of(guest));
        when(carts.findByUserIdAndProductIdAndSelectionKey(userId, "ring", "sel-1")).thenReturn(Optional.of(member));

        service.mergeGuestCart(userId, "guest-key");

        assertEquals(3, member.getQuantity());
        verify(carts).delete(guest);
    }

    @Test
    void loginMovesUniqueGuestLineOntoMember() {
        CartRepository carts = org.mockito.Mockito.mock(CartRepository.class);
        CartService service = new CartService(carts, org.mockito.Mockito.mock(ProductRepository.class));
        UUID userId = UUID.randomUUID();
        CartItemEntity guest = new CartItemEntity(null, "guest-key", "ring", "M", 1, null);
        guest.setSelection(null, null, "sel-2");
        when(carts.findAllByGuestKeyOrderByCreatedAtAsc("guest-key")).thenReturn(List.of(guest));
        when(carts.findByUserIdAndProductIdAndSelectionKey(userId, "ring", "sel-2")).thenReturn(Optional.empty());

        service.mergeGuestCart(userId, "guest-key");

        ArgumentCaptor<CartItemEntity> saved = ArgumentCaptor.forClass(CartItemEntity.class);
        verify(carts).save(saved.capture());
        assertEquals(userId, saved.getValue().getUserId());
        assertNull(saved.getValue().getGuestKey());
    }
}
