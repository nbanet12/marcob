package com.objet.jewelry.service;

import com.objet.jewelry.catalog.CollectionEntity;
import com.objet.jewelry.catalog.CollectionMapper;
import com.objet.jewelry.catalog.CollectionProductEntity;
import com.objet.jewelry.catalog.CollectionProductRepository;
import com.objet.jewelry.catalog.CollectionRepository;
import com.objet.jewelry.catalog.CollectionUpsertRequest;
import com.objet.jewelry.catalog.DisplayPlacementEntity;
import com.objet.jewelry.catalog.InventoryBatchRequest;
import com.objet.jewelry.catalog.InventoryUpdateRequest;
import com.objet.jewelry.catalog.PlacementEntry;
import com.objet.jewelry.catalog.PlacementRepository;
import com.objet.jewelry.catalog.ProductEntity;
import com.objet.jewelry.catalog.ProductOptions;
import com.objet.jewelry.catalog.ProductMapper;
import com.objet.jewelry.catalog.ProductRepository;
import com.objet.jewelry.catalog.ProductSizeEmbeddable;
import com.objet.jewelry.catalog.ProductUpsertRequest;
import com.objet.jewelry.auth.AuthUserPrincipal;
import com.objet.jewelry.auth.UserRole;
import com.objet.jewelry.model.CollectionEntry;
import com.objet.jewelry.model.InventoryItem;
import com.objet.jewelry.model.Product;
import com.objet.jewelry.model.ProductSize;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CatalogService {

    private static final List<String> PLACEMENT_PAGES = List.of("MAIN", "RECOMMEND", "SHOP");

    private final ProductRepository productRepository;
    private final CollectionRepository collectionRepository;
    private final CollectionProductRepository collectionProductRepository;
    private final PlacementRepository placementRepository;

    public CatalogService(
            ProductRepository productRepository,
            CollectionRepository collectionRepository,
            CollectionProductRepository collectionProductRepository,
            PlacementRepository placementRepository
    ) {
        this.productRepository = productRepository;
        this.collectionRepository = collectionRepository;
        this.collectionProductRepository = collectionProductRepository;
        this.placementRepository = placementRepository;
    }

    private boolean isShopVisible(ProductEntity entity) {
        boolean admin = viewerIsAdmin();
        if (entity.isAdminOnly() && !admin) {
            return false;
        }
        if (!entity.isVisible()) {
            return false;
        }
        if (entity.isPublishedNow() || entity.isShowBeforeOpen()) {
            return true;
        }
        return entity.isAdminOnly() && admin;
    }

    private static boolean viewerIsAdmin() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof AuthUserPrincipal principal) {
            return principal.user().role() == UserRole.ADMIN;
        }
        return false;
    }

    @Transactional(readOnly = true)
    public List<Product> findAllProducts() {
        return productRepository.findAllByVisibleTrueOrderBySortOrderAscNameAsc().stream()
                .filter(this::isShopVisible)
                .map(ProductMapper::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<Product> findAllProductsAdmin() {
        return productRepository.findAllByOrderBySortOrderAscNameAsc().stream()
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
        ProductEntity entity = productRepository.lockByIdx(idx)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "상품을 찾을 수 없습니다."));
        ProductMapper.apply(entity, request);
        return ProductMapper.toDto(productRepository.save(entity));
    }

    @Transactional
    public void deleteProduct(long idx) {
        ProductEntity entity = productRepository.lockByIdx(idx)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "상품을 찾을 수 없습니다."));
        productRepository.delete(entity);
    }

    @Transactional
    public Product addProductImage(long idx, String imageUrl, String role, String ratio, String label) {
        return addProductImage(idx, imageUrl, role, ratio, label, null);
    }

    @Transactional
    public Product addProductImage(long idx, String imageUrl, String role, String ratio, String label, String thumbUrl) {
        ProductEntity entity = productRepository.lockByIdx(idx)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "상품을 찾을 수 없습니다."));
        entity.appendImage(imageUrl, ratio, label, role, thumbUrl);
        entity.touch();
        return ProductMapper.toDto(productRepository.save(entity));
    }

    @Transactional
    public Product addProductImage(long idx, String imageUrl, int slot, String ratio, String label) {
        return addProductImage(idx, imageUrl, slot <= 0 ? "gallery" : "detail", ratio, label);
    }

    // ---------------------------------------------------------------------
    // Collections
    // ---------------------------------------------------------------------

    private List<String> productIdsFor(String collectionId) {
        return collectionProductRepository.findByIdCollectionIdOrderBySortOrderAsc(collectionId).stream()
                .map(cp -> cp.getId().getProductId())
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CollectionEntry> findAllCollections() {
        return collectionRepository.findAllByVisibleTrueOrderBySortOrderAscYearDescNAsc().stream()
                .map(entity -> CollectionMapper.toDto(entity, productIdsFor(entity.getId())))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CollectionEntry> findAllCollectionsAdmin() {
        return collectionRepository.findAllByOrderBySortOrderAscYearDescNAsc().stream()
                .map(entity -> CollectionMapper.toDto(entity, productIdsFor(entity.getId())))
                .toList();
    }

    private CollectionEntity requireCollection(String id) {
        return collectionRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Collection not found: " + id));
    }

    @Transactional(readOnly = true)
    public CollectionEntry findCollection(String id) {
        CollectionEntity entity = requireCollection(id);
        if (!entity.isVisible()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Collection not found: " + id);
        }
        return CollectionMapper.toDto(entity, productIdsFor(id));
    }

    @Transactional(readOnly = true)
    public CollectionEntry findCollectionAdmin(String id) {
        CollectionEntity entity = requireCollection(id);
        return CollectionMapper.toDto(entity, productIdsFor(id));
    }

    private void replaceCollectionProducts(String collectionId, List<String> productIds) {
        collectionProductRepository.deleteAllByCollectionId(collectionId);
        if (productIds == null || productIds.isEmpty()) {
            return;
        }
        List<CollectionProductEntity> links = new java.util.ArrayList<>();
        for (int i = 0; i < productIds.size(); i++) {
            links.add(new CollectionProductEntity(collectionId, productIds.get(i), i));
        }
        collectionProductRepository.saveAll(links);
    }

    @Transactional
    public CollectionEntry createCollection(String id, CollectionUpsertRequest request) {
        if (collectionRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Collection already exists: " + id);
        }
        CollectionEntity entity = CollectionEntity.create(id);
        CollectionMapper.apply(entity, request);
        collectionRepository.save(entity);
        replaceCollectionProducts(id, request.products());
        return CollectionMapper.toDto(entity, productIdsFor(id));
    }

    @Transactional
    public CollectionEntry updateCollection(String id, CollectionUpsertRequest request) {
        CollectionEntity entity = requireCollection(id);
        CollectionMapper.apply(entity, request);
        collectionRepository.save(entity);
        if (request.products() != null) {
            replaceCollectionProducts(id, request.products());
        }
        return CollectionMapper.toDto(entity, productIdsFor(id));
    }

    @Transactional
    public void deleteCollection(String id) {
        CollectionEntity entity = requireCollection(id);
        collectionProductRepository.deleteAllByCollectionId(id);
        collectionRepository.delete(entity);
    }

    // ---------------------------------------------------------------------
    // Display placements
    // ---------------------------------------------------------------------

    private String normalizePage(String page) {
        if (page == null || !PLACEMENT_PAGES.contains(page.toUpperCase())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "page는 MAIN, RECOMMEND, SHOP 중 하나여야 합니다.");
        }
        return page.toUpperCase();
    }

    @Transactional(readOnly = true)
    public List<PlacementEntry> findPlacements(String page) {
        return placementRepository.findByPageOrderByLayerAscSortOrderAsc(normalizePage(page)).stream()
                .map(PlacementEntry::from)
                .toList();
    }

    @Transactional
    public List<PlacementEntry> replacePlacements(String page, List<PlacementEntry> items) {
        String normalized = normalizePage(page);
        placementRepository.deleteAllByPage(normalized);
        if (items == null || items.isEmpty()) {
            return List.of();
        }
        List<DisplayPlacementEntity> entities = items.stream()
                .map(item -> new DisplayPlacementEntity(normalized, item.layer(), item.productId(), item.sortOrder()))
                .toList();
        placementRepository.saveAll(entities);
        return findPlacements(normalized);
    }

    // ---------------------------------------------------------------------
    // Inventory
    // ---------------------------------------------------------------------

    @Transactional(readOnly = true)
    public List<InventoryItem> findAllInventory() {
        return productRepository.findAllByOrderBySortOrderAscNameAsc().stream()
                .map(entity -> new InventoryItem(
                        entity.getIdx(),
                        entity.getId(),
                        entity.getName(),
                        entity.getRef(),
                        entity.isVisible(),
                        entity.getSizes().stream()
                                .map(sz -> new ProductSize(sz.getLabel(), sz.getQuantity(), sz.getAdditionalPrice(), sz.isUnlimited()))
                                .toList()
                ))
                .toList();
    }

    @Transactional
    public InventoryItem updateInventory(long idx, InventoryUpdateRequest request) {
        ProductEntity entity = productRepository.lockByIdx(idx)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "상품을 찾을 수 없습니다."));
        if (request.visible() != null) {
            entity.setVisible(request.visible());
        }
        if (request.sizes() != null) {
            entity.setSizes(ProductOptions.mapSizes(request.sizes()));
        }
        entity.touch();
        productRepository.save(entity);
        return new InventoryItem(
                entity.getIdx(),
                entity.getId(),
                entity.getName(),
                entity.getRef(),
                entity.isVisible(),
                entity.getSizes().stream()
                        .map(sz -> new ProductSize(sz.getLabel(), sz.getQuantity(), sz.getAdditionalPrice(), sz.isUnlimited()))
                        .toList()
        );
    }

    @Transactional
    public List<InventoryItem> updateInventoryBatch(InventoryBatchRequest request) {
        if (request == null || request.items() == null || request.items().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "저장할 재고가 없습니다.");
        }
        return request.items().stream()
                .filter(item -> item != null && item.idx() != null)
                .sorted(java.util.Comparator.comparing(com.objet.jewelry.catalog.InventoryBatchItem::idx))
                .map(item -> updateInventory(item.idx(), new InventoryUpdateRequest(item.visible(), item.sizes())))
                .toList();
    }

    @Transactional
    public Product removeProductImage(long idx, String imageUrl) {
        ProductEntity entity = productRepository.lockByIdx(idx)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "상품을 찾을 수 없습니다."));
        entity.removeImageByUrl(imageUrl);
        entity.touch();
        return ProductMapper.toDto(productRepository.save(entity));
    }
}
