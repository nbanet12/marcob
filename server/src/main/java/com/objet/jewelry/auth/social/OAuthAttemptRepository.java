package com.objet.jewelry.auth.social;
import jakarta.persistence.LockModeType;
import java.util.Optional;
import org.springframework.data.jpa.repository.*;
public interface OAuthAttemptRepository extends JpaRepository<OAuthAttempt, String> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select a from OAuthAttempt a where a.stateHash = :hash")
    Optional<OAuthAttempt> lockByHash(String hash);
}
