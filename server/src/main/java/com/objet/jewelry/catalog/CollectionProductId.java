package com.objet.jewelry.catalog;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import java.io.Serializable;
import java.util.Objects;

@Embeddable
public class CollectionProductId implements Serializable {

    @Column(name = "collection_id", length = 60)
    private String collectionId;

    @Column(name = "product_id", length = 120)
    private String productId;

    protected CollectionProductId() {
    }

    public CollectionProductId(String collectionId, String productId) {
        this.collectionId = collectionId;
        this.productId = productId;
    }

    public String getCollectionId() {
        return collectionId;
    }

    public String getProductId() {
        return productId;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof CollectionProductId that)) {
            return false;
        }
        return Objects.equals(collectionId, that.collectionId) && Objects.equals(productId, that.productId);
    }

    @Override
    public int hashCode() {
        return Objects.hash(collectionId, productId);
    }
}
