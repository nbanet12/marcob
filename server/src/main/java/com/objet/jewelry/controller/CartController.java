package com.objet.jewelry.controller;

import com.objet.jewelry.cart.AddCartItemRequest;
import com.objet.jewelry.cart.CartResponse;
import com.objet.jewelry.cart.UpdateCartItemRequest;
import com.objet.jewelry.service.CartService;
import com.objet.jewelry.shop.ShopActor;
import com.objet.jewelry.shop.ShopActorResolver;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import java.util.Map;
import java.util.UUID;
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
    private final ShopActorResolver shopActors;

    public CartController(CartService cartService, ShopActorResolver shopActors) {
        this.cartService = cartService;
        this.shopActors = shopActors;
    }

    @GetMapping
    public CartResponse get(HttpServletRequest request, HttpServletResponse response) {
        return cartService.getCart(actor(request, response));
    }

    @PostMapping
    public CartResponse add(
            HttpServletRequest request,
            HttpServletResponse response,
            @Valid @RequestBody AddCartItemRequest body
    ) {
        return cartService.addItem(actor(request, response), body);
    }

    @PatchMapping("/{itemId}")
    public CartResponse update(
            HttpServletRequest request,
            HttpServletResponse response,
            @PathVariable UUID itemId,
            @Valid @RequestBody UpdateCartItemRequest body
    ) {
        return cartService.updateItemQuantity(actor(request, response), itemId, body.quantity());
    }

    @DeleteMapping("/{itemId}")
    public CartResponse remove(HttpServletRequest request, HttpServletResponse response, @PathVariable UUID itemId) {
        return cartService.removeItem(actor(request, response), itemId);
    }

    @DeleteMapping
    public Map<String, Boolean> clear(HttpServletRequest request, HttpServletResponse response) {
        cartService.clearCart(actor(request, response));
        return Map.of("ok", true);
    }

    private ShopActor actor(HttpServletRequest request, HttpServletResponse response) {
        return shopActors.resolve(request, response);
    }
}
