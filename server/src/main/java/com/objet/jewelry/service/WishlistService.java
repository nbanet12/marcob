package com.objet.jewelry.service;

import com.objet.jewelry.catalog.ProductEntity;
import com.objet.jewelry.catalog.ProductMapper;
import com.objet.jewelry.catalog.ProductRepository;
import com.objet.jewelry.wishlist.WishlistItemDto;
import com.objet.jewelry.wishlist.WishlistItemEntity;
import com.objet.jewelry.wishlist.WishlistRepository;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class WishlistService {

    private final WishlistRepository wishlistRepository;
    private final ProductRepository productRepository;

    public WishlistService(WishlistRepository wishlistRepository, ProductRepository productRepository) {
        this.wishlistRepository = wishlistRepository;
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public List<WishlistItemDto> list(UUID userId) {
        return wishlistRepository.findAllByUserIdOrderByCreatedAtDesc(userId).stream()
                .flatMap(item -> productRepository.findById(item.getProductId())
                        .map(product -> new WishlistItemDto(item.getId(), ProductMapper.toDto(product), item.getCreatedAt()))
                        .stream())
                .toList();
    }

    @Transactional
    public WishlistItemDto add(UUID userId, long productIdx) {
        ProductEntity product = productRepository.findByIdx(productIdx)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "상품을 찾을 수 없습니다."));
        WishlistItemEntity item = wishlistRepository.findByUserIdAndProductId(userId, product.getId())
                .orElseGet(() -> wishlistRepository.save(new WishlistItemEntity(userId, product.getId())));
        return new WishlistItemDto(item.getId(), ProductMapper.toDto(product), item.getCreatedAt());
    }

    @Transactional
    public void remove(UUID userId, long productIdx) {
        ProductEntity product = productRepository.findByIdx(productIdx)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "상품을 찾을 수 없습니다."));
        wishlistRepository.findByUserIdAndProductId(userId, product.getId())
                .ifPresent(wishlistRepository::delete);
    }
}
