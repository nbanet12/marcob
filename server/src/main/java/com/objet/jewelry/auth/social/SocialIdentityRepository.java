package com.objet.jewelry.auth.social;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;
public interface SocialIdentityRepository extends JpaRepository<SocialIdentity, UUID> {
    Optional<SocialIdentity> findByProviderAndSubject(String provider, String subject);
    void deleteAllByUserId(UUID userId);
}
