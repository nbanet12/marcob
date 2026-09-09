package com.objet.jewelry.catalog;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;

@Entity
@Table(name = "display_placements")
public class DisplayPlacementEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, length = 20)
    private String page;

    @Column(nullable = false, length = 40)
    private String layer;

    @Column(name = "product_id", nullable = false, length = 120)
    private String productId;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    protected DisplayPlacementEntity() {
    }

    public DisplayPlacementEntity(String page, String layer, String productId, int sortOrder) {
        this.page = page;
        this.layer = layer;
        this.productId = productId;
        this.sortOrder = sortOrder;
    }

    public UUID getId() {
        return id;
    }

    public String getPage() {
        return page;
    }

    public String getLayer() {
        return layer;
    }

    public String getProductId() {
        return productId;
    }

    public int getSortOrder() {
        return sortOrder;
    }

    public void setSortOrder(int sortOrder) {
        this.sortOrder = sortOrder;
    }
}
