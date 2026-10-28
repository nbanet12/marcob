package com.objet.jewelry.order;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.util.UUID;

@Entity
@Table(name = "order_items")
public class OrderItemEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    private OrderEntity order;

    @Column(name = "product_id", nullable = false, length = 120)
    private String productId;

    @Column(name = "product_idx")
    private Long productIdx;

    @Column(name = "product_name", nullable = false)
    private String productName;

    @Column(name = "product_ref", length = 32)
    private String productRef;

    @Column(name = "size_label", length = 32)
    private String sizeLabel;

    @Column(name = "material_label", length = 120)
    private String materialLabel;
    @Column(name = "gemstone_label", length = 120)
    private String gemstoneLabel;
    @Column(columnDefinition = "bigint default 0", nullable = false)
    private long basePrice;
    @Column(columnDefinition = "bigint default 0", nullable = false)
    private long materialPrice;
    @Column(columnDefinition = "bigint default 0", nullable = false)
    private long sizePrice;
    @Column(columnDefinition = "bigint default 0", nullable = false)
    private long gemstonePrice;
    @Column(columnDefinition = "boolean default true", nullable = false)
    private boolean inventoryReserved = true;

    public void setSelection(com.objet.jewelry.catalog.ProductOptions.Selection selected) {
        materialLabel = selected.material(); gemstoneLabel = selected.gemstone();
        basePrice = selected.basePrice(); materialPrice = selected.materialPrice();
        sizePrice = selected.sizePrice(); gemstonePrice = selected.gemstonePrice();
        inventoryReserved = !selected.unlimited();
    }
    public String getMaterialLabel() { return materialLabel; }
    public String getGemstoneLabel() { return gemstoneLabel; }
    public long getBasePrice() { return basePrice; }
    public long getMaterialPrice() { return materialPrice; }
    public long getSizePrice() { return sizePrice; }
    public long getGemstonePrice() { return gemstonePrice; }
    public boolean isInventoryReserved() { return inventoryReserved; }
    public void releaseInventoryReservation() { inventoryReserved = false; }

    @Column(length = 24)
    private String engraving;

    @Column(name = "unit_price", nullable = false)
    private long unitPrice;

    @Column(nullable = false)
    private int quantity;

    protected OrderItemEntity() {
    }

    public OrderItemEntity(
            String productId, Long productIdx, String productName, String productRef,
            String sizeLabel, long unitPrice, int quantity
    ) {
        this(productId, productIdx, productName, productRef, sizeLabel, null, unitPrice, quantity);
    }

    public OrderItemEntity(
            String productId, Long productIdx, String productName, String productRef,
            String sizeLabel, String engraving, long unitPrice, int quantity
    ) {
        this.productId = productId;
        this.productIdx = productIdx;
        this.productName = productName;
        this.productRef = productRef;
        this.sizeLabel = sizeLabel;
        this.engraving = engraving;
        this.unitPrice = unitPrice;
        this.quantity = quantity;
    }

    public UUID getId() {
        return id;
    }

    public OrderEntity getOrder() {
        return order;
    }

    public void setOrder(OrderEntity order) {
        this.order = order;
    }

    public String getProductId() {
        return productId;
    }

    public Long getProductIdx() {
        return productIdx;
    }

    public String getProductName() {
        return productName;
    }

    public String getProductRef() {
        return productRef;
    }

    public String getSizeLabel() {
        return sizeLabel;
    }

    public String getEngraving() {
        return engraving;
    }

    public long getUnitPrice() {
        return unitPrice;
    }

    public int getQuantity() {
        return quantity;
    }

    public long lineTotal() {
        return unitPrice * quantity;
    }
}
