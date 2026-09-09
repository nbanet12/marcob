package com.objet.jewelry.support;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InquiryRepository extends JpaRepository<InquiryEntity, UUID> {

    List<InquiryEntity> findAllByUserIdOrderByCreatedAtDesc(UUID userId);

    List<InquiryEntity> findAllByOrderByCreatedAtDesc();

    long countByStatus(InquiryStatus status);
}
