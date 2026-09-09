package com.objet.jewelry.order;

import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface OrderItemRepository extends JpaRepository<OrderItemEntity, UUID> {

    @Query("select (count(oi) > 0) from OrderItemEntity oi "
            + "where oi.order.userId = :userId and oi.productId = :productId "
            + "and oi.order.status <> com.objet.jewelry.order.OrderStatus.CANCELLED")
    boolean existsPurchase(@Param("userId") UUID userId, @Param("productId") String productId);
}
