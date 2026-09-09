package com.objet.jewelry.catalog;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

public interface CollectionProductRepository extends JpaRepository<CollectionProductEntity, CollectionProductId> {

    List<CollectionProductEntity> findByIdCollectionIdOrderBySortOrderAsc(String collectionId);

    @Modifying
    @Query("delete from CollectionProductEntity cp where cp.id.collectionId = :collectionId")
    void deleteAllByCollectionId(String collectionId);
}
