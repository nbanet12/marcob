package com.objet.jewelry.support;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CustomRequestRepository extends JpaRepository<CustomRequestEntity, UUID> {

    List<CustomRequestEntity> findAllByUserIdOrderByCreatedAtDesc(UUID userId);

    List<CustomRequestEntity> findAllByOrderByCreatedAtDesc();

    long countByStatusIn(java.util.Collection<CustomRequestStatus> statuses);
}
