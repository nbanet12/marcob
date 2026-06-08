package com.objet.jewelry.catalog;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<ProductEntity, String> {

    @EntityGraph(attributePaths = {"images", "sizes"})
    List<ProductEntity> findAllByVisibleTrueOrderByNameAsc();

    @EntityGraph(attributePaths = {"images", "sizes"})
    List<ProductEntity> findAllByOrderByNameAsc();

    @EntityGraph(attributePaths = {"images", "sizes"})
    Optional<ProductEntity> findByIdx(long idx);
}
