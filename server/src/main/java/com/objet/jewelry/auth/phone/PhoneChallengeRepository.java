package com.objet.jewelry.auth.phone;
import jakarta.persistence.LockModeType;
import java.time.Instant;
import java.util.*;
import org.springframework.data.jpa.repository.*;
public interface PhoneChallengeRepository extends JpaRepository<PhoneChallenge, UUID> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from PhoneChallenge c where c.id = :id")
    Optional<PhoneChallenge> lockById(UUID id);
    Optional<PhoneChallenge> findFirstByUserIdOrderByCreatedAtDesc(UUID userId);
    long countByUserIdAndCreatedAtAfter(UUID userId, Instant cutoff);
    long countByPhoneAndCreatedAtAfter(String phone, Instant cutoff);
    void deleteAllByUserId(UUID userId);
}
