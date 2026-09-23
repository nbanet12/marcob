package com.objet.jewelry.cart;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(
        name = "cart_items",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_cart_selection", columnNames = {"user_id", "product_id", "selection_key"}),
                @UniqueConstraint(name = "uk_cart_guest_selection", columnNames = {"guest_key", "product_id", "selection_key"})
        }
)
public class CartItemEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "user_id")
    private UUID userId;

    @Column(name = "guest_key", length = 64)
    private String guestKey;

    @Column(name = "product_id", nullable = false, length = 120)
    private String productId;

    @Column(name = "size_label", length = 32)
    private String sizeLabel;

    @Column(name = "material_label", length = 120)
    private String materialLabel;
    @Column(name = "gemstone_label", length = 120)
    private String gemstoneLabel;
    @Column(name = "selection_key", length = 64)
    private String selectionKey;

    public String getMaterialLabel() { return materialLabel; }
    public String getGemstoneLabel() { return gemstoneLabel; }
    public void setSelection(String material, String gemstone, String key) {
        materialLabel = material;
        gemstoneLabel = gemstone;
        selectionKey = key;
    }

    @Column(length = 24)
    private String engraving;

    @Column(nullable = false)
    private int quantity;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    protected CartItemEntity() {
    }

    public CartItemEntity(UUID userId, String productId, String sizeLabel, int quantity) {
        this(userId, productId, sizeLabel, quantity, null);
    }

    public CartItemEntity(UUID userId, String productId, String sizeLabel, int quantity, String engraving) {
        this(userId, null, productId, sizeLabel, quantity, engraving);
    }

    public CartItemEntity(UUID userId, String guestKey, String productId, String sizeLabel, int quantity, String engraving) {
        this.userId = userId;
        this.guestKey = guestKey;
        this.productId = productId;
        this.sizeLabel = sizeLabel;
        this.quantity = quantity;
        this.engraving = engraving;
    }

    public UUID getId() {
        return id;
    }

    public UUID getUserId() {
        return userId;
    }

    public void setUserId(UUID userId) {
        this.userId = userId;
    }

    public String getGuestKey() {
        return guestKey;
    }

    public void setGuestKey(String guestKey) {
        this.guestKey = guestKey;
    }

    public String getProductId() {
        return productId;
    }

    public String getSelectionKey() {
        return selectionKey;
    }

    public String getSizeLabel() {
        return sizeLabel;
    }

    public String getEngraving() {
        return engraving;
    }

    public void setEngraving(String engraving) {
        this.engraving = engraving;
    }

    public int getQuantity() {
        return quantity;
    }

    public void setQuantity(int quantity) {
        this.quantity = quantity;
    }

    public void touch() {
        this.updatedAt = Instant.now();
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
