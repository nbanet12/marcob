package com.objet.jewelry.controller;

import com.objet.jewelry.auth.AuthUserPrincipal;
import com.objet.jewelry.service.WishlistService;
import com.objet.jewelry.wishlist.AddWishlistRequest;
import com.objet.jewelry.wishlist.WishlistItemDto;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {

    private final WishlistService wishlistService;

    public WishlistController(WishlistService wishlistService) {
        this.wishlistService = wishlistService;
    }

    @GetMapping
    public List<WishlistItemDto> list(@AuthenticationPrincipal AuthUserPrincipal principal) {
        return wishlistService.list(principal.id());
    }

    @PostMapping
    public WishlistItemDto add(@AuthenticationPrincipal AuthUserPrincipal principal, @Valid @RequestBody AddWishlistRequest request) {
        return wishlistService.add(principal.id(), request.productIdx());
    }

    @DeleteMapping("/{productIdx}")
    public Map<String, Boolean> remove(@AuthenticationPrincipal AuthUserPrincipal principal, @PathVariable long productIdx) {
        wishlistService.remove(principal.id(), productIdx);
        return Map.of("ok", true);
    }
}
