package com.objet.jewelry.catalog;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PlacementRepository extends JpaRepository<DisplayPlacementEntity, java.util.UUID> {

    List<DisplayPlacementEntity> findByPageOrderByLayerAscSortOrderAsc(String page);

    @Modifying
    @Query("delete from DisplayPlacementEntity p where p.page = :page")
    void deleteAllByPage(@Param("page") String page);
}
