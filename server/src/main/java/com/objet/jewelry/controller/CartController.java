package com.objet.jewelry.controller;

import com.objet.jewelry.auth.AuthUserPrincipal;
import com.objet.jewelry.cart.AddCartItemRequest;
import com.objet.jewelry.cart.CartResponse;
import com.objet.jewelry.cart.UpdateCartItemRequest;
import com.objet.jewelry.service.CartService;
import jakarta.validation.Valid;
import java.util.Map;
import java.util.UUID;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    public CartResponse get(@AuthenticationPrincipal AuthUserPrincipal principal) {
        return cartService.getCart(principal.id());
    }

    @PostMapping
    public CartResponse add(@AuthenticationPrincipal AuthUserPrincipal principal, @Valid @RequestBody AddCartItemRequest request) {
        return cartService.addItem(principal.id(), request);
    }

    @PatchMapping("/{itemId}")
    public CartResponse update(
            @AuthenticationPrincipal AuthUserPrincipal principal,
            @PathVariable UUID itemId,
            @Valid @RequestBody UpdateCartItemRequest request
    ) {
        return cartService.updateItemQuantity(principal.id(), itemId, request.quantity());
    }

    @DeleteMapping("/{itemId}")
    public CartResponse remove(@AuthenticationPrincipal AuthUserPrincipal principal, @PathVariable UUID itemId) {
        return cartService.removeItem(principal.id(), itemId);
    }

    @DeleteMapping
    public Map<String, Boolean> clear(@AuthenticationPrincipal AuthUserPrincipal principal) {
        cartService.clearCart(principal.id());
        return Map.of("ok", true);
    }
}
