package com.objet.jewelry.auth.session;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "auth_refresh_sessions", indexes = @Index(name = "idx_refresh_user", columnList = "user_id"))
public class RefreshSession {
    @Id private UUID id;
    @Column(name = "user_id", nullable = false) private UUID userId;
    @Column(nullable = false, unique = true, length = 64) private String tokenHash;
    @Column(nullable = false) private Instant expiresAt;
    @Column(nullable = false) private boolean persistent;
    protected RefreshSession() {}
    public RefreshSession(UUID userId, String tokenHash, Instant expiresAt, boolean persistent) {
        this.id = UUID.randomUUID(); this.userId = userId; this.tokenHash = tokenHash;
        this.expiresAt = expiresAt; this.persistent = persistent;
    }
    public UUID getUserId() { return userId; }
    public String getTokenHash() { return tokenHash; }
    public Instant getExpiresAt() { return expiresAt; }
    public boolean isPersistent() { return persistent; }
    public void rotate(String value) { tokenHash = value; }
}
