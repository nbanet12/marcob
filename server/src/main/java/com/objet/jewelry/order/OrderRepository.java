package com.objet.jewelry.order;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderRepository extends JpaRepository<OrderEntity, UUID> {

    @EntityGraph(attributePaths = {"items"})
    List<OrderEntity> findAllByUserIdOrderByCreatedAtDesc(UUID userId);

    @EntityGraph(attributePaths = {"items"})
    List<OrderEntity> findAllByOrderByCreatedAtDesc();

    @EntityGraph(attributePaths = {"items"})
    Optional<OrderEntity> findById(UUID id);

    @EntityGraph(attributePaths = {"items"})
    Optional<OrderEntity> findByRef(String ref);

    @EntityGraph(attributePaths = {"items"})
    List<OrderEntity> findAllByUserIdAndPaymentStatus(UUID userId, PaymentStatus paymentStatus);

    boolean existsByRef(String ref);
}
