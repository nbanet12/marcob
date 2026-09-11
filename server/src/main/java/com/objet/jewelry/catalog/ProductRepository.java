package com.objet.jewelry.catalog;

import java.util.List;
import java.util.Optional;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProductRepository extends JpaRepository<ProductEntity, String> {

    @EntityGraph(attributePaths = {"images", "sizes"})
    List<ProductEntity> findAllByVisibleTrueOrderBySortOrderAscNameAsc();

    @EntityGraph(attributePaths = {"images", "sizes"})
    List<ProductEntity> findAllByOrderBySortOrderAscNameAsc();

    @EntityGraph(attributePaths = {"images", "sizes"})
    Optional<ProductEntity> findByIdx(long idx);

    @EntityGraph(attributePaths = {"images", "sizes"})
    Optional<ProductEntity> findById(String id);

    boolean existsByIdIn(List<String> ids);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from ProductEntity p where p.id = :id")
    Optional<ProductEntity> lockById(@Param("id") String id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from ProductEntity p where p.idx = :idx")
    Optional<ProductEntity> lockByIdx(@Param("idx") long idx);
}
