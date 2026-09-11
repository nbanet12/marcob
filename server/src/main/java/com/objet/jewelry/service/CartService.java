package com.objet.jewelry.service;

import com.objet.jewelry.cart.AddCartItemRequest;
import com.objet.jewelry.cart.CartItemDto;
import com.objet.jewelry.cart.CartItemEntity;
import com.objet.jewelry.cart.CartRepository;
import com.objet.jewelry.cart.CartResponse;
import com.objet.jewelry.catalog.ProductEntity;
import com.objet.jewelry.catalog.ProductPurchaseRules;
import com.objet.jewelry.catalog.ProductRepository;
import com.objet.jewelry.order.EngravingRules;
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

    private String normalizeSize(ProductEntity product, String requestedSize) {
        if (product.getSizes().isEmpty()) {
            return null;
        }
        String target = requestedSize == null ? "" : requestedSize.trim();
        boolean matches = product.getSizes().stream()
                .anyMatch(sz -> sz.getLabel() != null && sz.getLabel().trim().equalsIgnoreCase(target));
        if (target.isEmpty() || !matches) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "사이즈를 선택해 주세요.");
        }
        return target;
    }

    @Transactional(readOnly = true)
    public CartResponse getCart(UUID userId) {
        List<CartItemEntity> items = cartRepository.findAllByUserIdOrderByCreatedAtAsc(userId);
        List<CartItemDto> dtos = new java.util.ArrayList<>();
        long total = 0;
        for (CartItemEntity item : items) {
            Optional<ProductEntity> productOpt = productRepository.findById(item.getProductId());
            if (productOpt.isEmpty()) {
                continue;
            }
            ProductEntity product = productOpt.get();
            long lineTotal = product.getPrice() * item.getQuantity();
            total += lineTotal;
            dtos.add(new CartItemDto(
                    item.getId(),
                    product.getId(),
                    product.getIdx(),
                    product.getName(),
                    product.getRef(),
                    product.getPrice(),
                    product.primaryImageUrl(),
                    item.getSizeLabel(),
                    item.getEngraving(),
                    item.getQuantity(),
                    lineTotal
            ));
        }
        return new CartResponse(dtos, total);
    }

    @Transactional
    public CartResponse addItem(UUID userId, AddCartItemRequest request) {
        ProductEntity product = productRepository.findByIdx(request.productIdx())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "상품을 찾을 수 없습니다."));
        ProductPurchaseRules.requirePurchasable(product);
        String sizeLabel = normalizeSize(product, request.size());
        int existingQty = cartRepository.findByUserIdAndProductIdAndSizeLabel(userId, product.getId(), sizeLabel)
                .map(CartItemEntity::getQuantity)
                .orElse(0);
        ProductPurchaseRules.requireStock(product, sizeLabel, existingQty + request.quantity());

        cartRepository.findByUserIdAndProductIdAndSizeLabel(userId, product.getId(), sizeLabel)
                .ifPresentOrElse(
                        existing -> {
                            existing.setQuantity(existing.getQuantity() + request.quantity());
                            if (request.engraving() != null && !request.engraving().isBlank()) {
                                existing.setEngraving(EngravingRules.normalize(request.engraving()));
                            }
                            existing.touch();
                            cartRepository.save(existing);
                        },
                        () -> cartRepository.save(new CartItemEntity(
                                userId, product.getId(), sizeLabel, request.quantity(), EngravingRules.normalize(request.engraving())
                        ))
                );
        return getCart(userId);
    }

    @Transactional
    public CartResponse updateItemQuantity(UUID userId, UUID itemId, int quantity) {
        CartItemEntity item = cartRepository.findByIdAndUserId(itemId, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "장바구니 항목을 찾을 수 없습니다."));
        ProductEntity product = productRepository.findById(item.getProductId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "상품을 찾을 수 없습니다."));
        if (quantity > item.getQuantity()) {
            ProductPurchaseRules.requirePurchasable(product);
        }
        ProductPurchaseRules.requireStock(product, item.getSizeLabel(), quantity);
        item.setQuantity(quantity);
        item.touch();
        cartRepository.save(item);
        return getCart(userId);
    }

    @Transactional
    public CartResponse removeItem(UUID userId, UUID itemId) {
        CartItemEntity item = cartRepository.findByIdAndUserId(itemId, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "장바구니 항목을 찾을 수 없습니다."));
        cartRepository.delete(item);
        return getCart(userId);
    }

    @Transactional
    public void clearCart(UUID userId) {
        cartRepository.deleteAllByUserId(userId);
    }
}
