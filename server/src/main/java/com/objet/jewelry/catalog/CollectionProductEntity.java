package com.objet.jewelry.catalog;

import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name = "collection_products")
public class CollectionProductEntity {

    @EmbeddedId
    private CollectionProductId id;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    protected CollectionProductEntity() {
    }

    public CollectionProductEntity(String collectionId, String productId, int sortOrder) {
        this.id = new CollectionProductId(collectionId, productId);
        this.sortOrder = sortOrder;
    }

    public CollectionProductId getId() {
        return id;
    }

    public int getSortOrder() {
        return sortOrder;
    }

    public void setSortOrder(int sortOrder) {
        this.sortOrder = sortOrder;
    }
}
