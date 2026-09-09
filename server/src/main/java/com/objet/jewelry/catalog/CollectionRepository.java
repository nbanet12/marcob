package com.objet.jewelry.catalog;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CollectionRepository extends JpaRepository<CollectionEntity, String> {

    List<CollectionEntity> findAllByVisibleTrueOrderBySortOrderAscYearDescNAsc();

    List<CollectionEntity> findAllByOrderBySortOrderAscYearDescNAsc();
}
