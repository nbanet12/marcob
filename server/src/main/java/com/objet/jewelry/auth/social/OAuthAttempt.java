package com.objet.jewelry.auth.social;
import jakarta.persistence.*;
import java.time.Instant;
@Entity
@Table(name = "auth_oauth_attempts")
public class OAuthAttempt {
    @Id @Column(length = 64) private String stateHash;
    @Column(nullable = false, length = 20) private String provider;
    @Column(nullable = false) private Instant expiresAt;
    @Column(nullable = false) private boolean rememberMe;
    @Column(nullable = false, length = 2048) private String nextPath;
    private Instant usedAt;
    protected OAuthAttempt() {}
    public OAuthAttempt(String stateHash, String provider, boolean rememberMe, String nextPath) {
        this.stateHash = stateHash; this.provider = provider; this.rememberMe = rememberMe; this.nextPath = nextPath;
        this.expiresAt = Instant.now().plusSeconds(600);
    }
    public boolean usable(String p) { return provider.equals(p) && usedAt == null && expiresAt.isAfter(Instant.now()); }
    public void consume() { usedAt = Instant.now(); }
    public boolean isRememberMe() { return rememberMe; }
    public String getNextPath() { return nextPath; }
}
