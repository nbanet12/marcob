package com.objet.jewelry.service;

import com.objet.jewelry.catalog.CatalogSeedData;
import com.objet.jewelry.catalog.ProductEntity;
import com.objet.jewelry.catalog.ProductMapper;
import com.objet.jewelry.catalog.ProductRepository;
import com.objet.jewelry.catalog.ProductUpsertRequest;
import com.objet.jewelry.model.CollectionEntry;
import com.objet.jewelry.model.Product;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CatalogService {

    private final ProductRepository productRepository;
    private final List<CollectionEntry> collections;
    private final Map<String, CollectionEntry> collectionsById;

    public CatalogService(ProductRepository productRepository) {
        this.productRepository = productRepository;
        this.collections = CatalogSeedData.collections();
        this.collectionsById = collections.stream()
                .collect(Collectors.toUnmodifiableMap(CollectionEntry::id, Function.identity()));
    }

    private boolean isShopVisible(ProductEntity entity) {
        if (!entity.isVisible()) {
            return false;
        }
        if (entity.isPublishedNow()) {
            return true;
        }
        return entity.isShowBeforeOpen();
    }

    @Transactional(readOnly = true)
    public List<Product> findAllProducts() {
        return productRepository.findAllByVisibleTrueOrderByNameAsc().stream()
                .filter(this::isShopVisible)
                .map(ProductMapper::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<Product> findAllProductsAdmin() {
        return productRepository.findAllByOrderByNameAsc().stream()
                .map(ProductMapper::toDto)
                .toList();
    }

    private ProductEntity requireByIdx(long idx) {
        return productRepository.findByIdx(idx)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found: " + idx));
    }

    @Transactional(readOnly = true)
    public Product findProduct(long idx) {
        return productRepository.findByIdx(idx)
                .filter(this::isShopVisible)
                .map(ProductMapper::toDto)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found: " + idx));
    }

    @Transactional(readOnly = true)
    public Product findProductAdmin(long idx) {
        return ProductMapper.toDto(requireByIdx(idx));
    }

    @Transactional
    public Product createProduct(ProductUpsertRequest request) {
        ProductEntity entity = new ProductEntity();
        entity.setId(UUID.randomUUID().toString().replace("-", ""));
        ProductMapper.apply(entity, request);
        entity = productRepository.saveAndFlush(entity);
        return ProductMapper.toDto(productRepository.findById(entity.getId()).orElseThrow());
    }

    @Transactional
    public Product updateProduct(long idx, ProductUpsertRequest request) {
        ProductEntity entity = requireByIdx(idx);
        ProductMapper.apply(entity, request);
        return ProductMapper.toDto(productRepository.save(entity));
    }

    @Transactional
    public void deleteProduct(long idx) {
        ProductEntity entity = requireByIdx(idx);
        productRepository.delete(entity);
    }

    @Transactional
    public Product addProductImage(long idx, String imageUrl, int slot, String ratio, String label) {
        ProductEntity entity = requireByIdx(idx);
        entity.upsertImageAt(slot, imageUrl, ratio, label);
        entity.touch();
        return ProductMapper.toDto(productRepository.save(entity));
    }

    public List<CollectionEntry> findAllCollections() {
        return collections;
    }

    public CollectionEntry findCollection(String id) {
        CollectionEntry entry = collectionsById.get(id);
        if (entry == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Collection not found: " + id);
        }
        return entry;
    }
}
