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
    @org.springframework.data.jpa.repository.Query("""
            select o from OrderEntity o
            where lower(replace(coalesce(o.customerName, ''), ' ', '')) = :name
               or lower(replace(coalesce(o.shippingName, ''), ' ', '')) = :name
            order by o.createdAt desc
            """)
    List<OrderEntity> findForLookupByName(@org.springframework.data.repository.query.Param("name") String name);

    @EntityGraph(attributePaths = {"items"})
    List<OrderEntity> findAllByUserIdAndPaymentStatus(UUID userId, PaymentStatus paymentStatus);

    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @org.springframework.data.jpa.repository.Query("select o from OrderEntity o where o.ref = :ref")
    Optional<OrderEntity> lockByRef(@org.springframework.data.repository.query.Param("ref") String ref);

    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @org.springframework.data.jpa.repository.Query("select o from OrderEntity o where o.id = :id")
    Optional<OrderEntity> lockById(@org.springframework.data.repository.query.Param("id") UUID id);

    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @org.springframework.data.jpa.repository.Query("select o from OrderEntity o where o.userId = :userId and o.paymentStatus = :status order by o.createdAt")
    List<OrderEntity> lockPendingForUser(@org.springframework.data.repository.query.Param("userId") UUID userId,
            @org.springframework.data.repository.query.Param("status") PaymentStatus status);

    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @org.springframework.data.jpa.repository.Query("select o from OrderEntity o where o.guestKey = :guestKey and o.paymentStatus = :status order by o.createdAt")
    List<OrderEntity> lockPendingForGuest(@org.springframework.data.repository.query.Param("guestKey") String guestKey,
            @org.springframework.data.repository.query.Param("status") PaymentStatus status);

    boolean existsByRef(String ref);
}
