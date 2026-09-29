package com.objet.jewelry.service;

import com.objet.jewelry.cart.AddCartItemRequest;
import com.objet.jewelry.cart.CartItemDto;
import com.objet.jewelry.cart.CartItemEntity;
import com.objet.jewelry.cart.CartRepository;
import com.objet.jewelry.cart.CartResponse;
import com.objet.jewelry.catalog.ProductEntity;
import com.objet.jewelry.catalog.ProductOptions;
import com.objet.jewelry.catalog.ProductPurchaseRules;
import com.objet.jewelry.catalog.ProductRepository;
import com.objet.jewelry.order.EngravingRules;
import com.objet.jewelry.shop.ShopActor;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CartService {

    private final CartRepository cartRepository;
    private final ProductRepository productRepository;

    public CartService(CartRepository cartRepository, ProductRepository productRepository) {
        this.cartRepository = cartRepository;
        this.productRepository = productRepository;
    }

    private static String selectionKey(ProductOptions.Selection selection, String engraving) {
        try {
            String raw = String.join("\u001f", java.util.Objects.toString(selection.size(), ""),
                    java.util.Objects.toString(selection.material(), ""), java.util.Objects.toString(selection.gemstone(), ""),
                    java.util.Objects.toString(engraving, ""));
            return java.util.HexFormat.of().formatHex(java.security.MessageDigest.getInstance("SHA-256")
                    .digest(raw.getBytes(java.nio.charset.StandardCharsets.UTF_8)));
        } catch (java.security.NoSuchAlgorithmException ex) { throw new IllegalStateException(ex); }
    }

    @Transactional
    public CartResponse getCart(ShopActor actor) {
        mergeGuestCart(actor);
        return readCart(actor);
    }

    @Transactional(readOnly = true)
    public CartResponse getCart(UUID userId) {
        return readCart(ShopActor.member(userId, null));
    }

    private CartResponse readCart(ShopActor actor) {
        List<CartItemEntity> items = listItems(actor);
        List<CartItemDto> dtos = new java.util.ArrayList<>();
        long total = 0;
        for (CartItemEntity item : items) {
            Optional<ProductEntity> productOpt = productRepository.findById(item.getProductId());
            if (productOpt.isEmpty()) {
                continue;
            }
            ProductEntity product = productOpt.get();
            ProductOptions.Selection selected;
            boolean available = true;
            String unavailableReason = null;
            try {
                selected = ProductOptions.resolve(product, item.getSizeLabel(), item.getMaterialLabel(), item.getGemstoneLabel());
                ProductPurchaseRules.requirePurchasable(product);
                ProductPurchaseRules.requireStock(product, item.getSizeLabel(), item.getQuantity());
            } catch (ResponseStatusException ex) {
                available = false;
                unavailableReason = ex.getReason();
                selected = new ProductOptions.Selection(item.getSizeLabel(), item.getMaterialLabel(), item.getGemstoneLabel(),
                        product.getPrice(), 0, 0, 0, false);
            }
            long lineTotal = Math.multiplyExact(selected.unitPrice(), item.getQuantity());
            total += lineTotal;
            dtos.add(new CartItemDto(
                    item.getId(),
                    product.getId(),
                    product.getIdx(),
                    product.getName(),
                    product.getRef(),
                    selected.unitPrice(),
                    product.primaryImageUrl(),
                    item.getSizeLabel(),
                    item.getMaterialLabel(), item.getGemstoneLabel(),
                    selected.basePrice(), selected.materialPrice(), selected.sizePrice(), selected.gemstonePrice(),
                    available, unavailableReason,
                    item.getEngraving(),
                    item.getQuantity(),
                    lineTotal
            ));
        }
        return new CartResponse(dtos, total);
    }

    @Transactional
    public CartResponse addItem(ShopActor actor, AddCartItemRequest request) {
        mergeGuestCart(actor);
        // Product lock also serializes two concurrent additions of the same configured item.
        ProductEntity product = productRepository.lockByIdx(request.productIdx())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "상품을 찾을 수 없습니다."));
        ProductPurchaseRules.requirePurchasable(product);
        ProductOptions.Selection selected = ProductOptions.resolve(product, request.size(), request.material(), request.gemstone());
        String engraving = EngravingRules.forProduct(product.isEngravingEnabled(), request.engraving());
        String key = selectionKey(selected, engraving);
        var existing = findExisting(actor, product.getId(), key);
        if (existing.isEmpty()) {
            existing = listItems(actor).stream()
                    .filter(old -> old.getProductId().equals(product.getId())
                            && java.util.Objects.equals(old.getSizeLabel(), selected.size())
                            && java.util.Objects.equals(old.getMaterialLabel(), selected.material())
                            && java.util.Objects.equals(old.getGemstoneLabel(), selected.gemstone())
                            && java.util.Objects.equals(EngravingRules.normalize(old.getEngraving()), engraving))
                    .findFirst();
        }
        long requestedTotal = (long) existing.map(CartItemEntity::getQuantity).orElse(0) + request.quantity();
        if (requestedTotal > 1_000) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "한 항목은 최대 1,000개까지 구매할 수 있습니다.");
        int quantity = (int) requestedTotal;
        ProductPurchaseRules.requireStock(product, selected.size(), quantity);
        CartItemEntity item = existing.orElseGet(() -> new CartItemEntity(
                actor.userId(), actor.isMember() ? null : actor.guestKey(), product.getId(), selected.size(), 0, engraving));
        item.setSelection(selected.material(), selected.gemstone(), key);
        item.setQuantity(quantity);
        item.touch();
        cartRepository.save(item);
        return readCart(actor);
    }

    @Transactional
    public CartResponse addItem(UUID userId, AddCartItemRequest request) {
        return addItem(ShopActor.member(userId, null), request);
    }

    @Transactional
    public CartResponse updateItemQuantity(ShopActor actor, UUID itemId, int quantity) {
        mergeGuestCart(actor);
        CartItemEntity item = requireOwnedItem(actor, itemId);
        ProductEntity product = productRepository.lockById(item.getProductId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "상품을 찾을 수 없습니다."));
        if (quantity > item.getQuantity()) {
            ProductPurchaseRules.requirePurchasable(product);
        }
        ProductOptions.resolve(product, item.getSizeLabel(), item.getMaterialLabel(), item.getGemstoneLabel());
        ProductPurchaseRules.requireStock(product, item.getSizeLabel(), quantity);
        item.setQuantity(quantity);
        item.touch();
        cartRepository.save(item);
        return readCart(actor);
    }

    @Transactional
    public CartResponse updateItemQuantity(UUID userId, UUID itemId, int quantity) {
        return updateItemQuantity(ShopActor.member(userId, null), itemId, quantity);
    }

    @Transactional
    public CartResponse removeItem(ShopActor actor, UUID itemId) {
        mergeGuestCart(actor);
        CartItemEntity item = requireOwnedItem(actor, itemId);
        cartRepository.delete(item);
        return readCart(actor);
    }

    @Transactional
    public CartResponse removeItem(UUID userId, UUID itemId) {
        return removeItem(ShopActor.member(userId, null), itemId);
    }

    @Transactional
    public void clearCart(ShopActor actor) {
        mergeGuestCart(actor);
        if (actor.isMember()) {
            cartRepository.deleteAllByUserId(actor.userId());
        } else {
            cartRepository.deleteAllByGuestKey(actor.guestKey());
        }
    }

    @Transactional
    public void clearCart(UUID userId) {
        cartRepository.deleteAllByUserId(userId);
    }

    @Transactional
    public void mergeGuestCart(ShopActor actor) {
        if (actor == null || !actor.isMember() || actor.guestKey() == null) {
            return;
        }
        mergeGuestCart(actor.userId(), actor.guestKey());
    }

    @Transactional
    public void mergeGuestCart(UUID userId, String guestKey) {
        if (userId == null || guestKey == null || guestKey.isBlank()) {
            return;
        }
        for (CartItemEntity guest : cartRepository.findAllByGuestKeyOrderByCreatedAtAsc(guestKey)) {
            Optional<CartItemEntity> existing = cartRepository.findByUserIdAndProductIdAndSelectionKey(
                    userId, guest.getProductId(), guest.getSelectionKey());
            if (existing.isPresent()) {
                CartItemEntity dest = existing.get();
                dest.setQuantity(Math.min(1_000, dest.getQuantity() + guest.getQuantity()));
                dest.touch();
                cartRepository.save(dest);
                cartRepository.delete(guest);
            } else {
                guest.setUserId(userId);
                guest.setGuestKey(null);
                guest.touch();
                cartRepository.save(guest);
            }
        }
    }

    public List<CartItemEntity> listItems(ShopActor actor) {
        if (actor.isMember()) {
            return cartRepository.findAllByUserIdOrderByCreatedAtAsc(actor.userId());
        }
        return cartRepository.findAllByGuestKeyOrderByCreatedAtAsc(actor.guestKey());
    }

    private Optional<CartItemEntity> findExisting(ShopActor actor, String productId, String key) {
        if (actor.isMember()) {
            return cartRepository.findByUserIdAndProductIdAndSelectionKey(actor.userId(), productId, key);
        }
        return cartRepository.findByGuestKeyAndProductIdAndSelectionKey(actor.guestKey(), productId, key);
    }

    private CartItemEntity requireOwnedItem(ShopActor actor, UUID itemId) {
        Optional<CartItemEntity> item = actor.isMember()
                ? cartRepository.findByIdAndUserId(itemId, actor.userId())
                : cartRepository.findByIdAndGuestKey(itemId, actor.guestKey());
        return item.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "장바구니 항목을 찾을 수 없습니다."));
    }
}
