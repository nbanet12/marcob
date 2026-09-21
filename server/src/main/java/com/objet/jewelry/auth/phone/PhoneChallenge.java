package com.objet.jewelry.auth.phone;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;
@Entity
@Table(name = "auth_phone_challenges", indexes = {
    @Index(name = "idx_phone_user_created", columnList = "user_id,created_at"),
    @Index(name = "idx_phone_created", columnList = "phone,created_at")})
public class PhoneChallenge {
    @Id private UUID id;
    @Column(name = "user_id", nullable = false) private UUID userId;
    @Column(nullable = false, length = 20) private String phone;
    @Column(nullable = false, length = 100) private String codeHash;
    @Column(name = "created_at", nullable = false) private Instant createdAt;
    @Column(nullable = false) private Instant expiresAt;
    @Column(nullable = false) private int attempts;
    private Instant usedAt;
    protected PhoneChallenge() {}
    public PhoneChallenge(UUID userId, String phone, String codeHash, Instant now) {
        this.id = UUID.randomUUID(); this.userId = userId; this.phone = phone; this.codeHash = codeHash;
        this.createdAt = now; this.expiresAt = now.plusSeconds(300);
    }
    public UUID getId() { return id; }
    public UUID getUserId() { return userId; }
    public String getPhone() { return phone; }
    public String getCodeHash() { return codeHash; }
    public Instant getExpiresAt() { return expiresAt; }
    public Instant getCreatedAt() { return createdAt; }
    public int getAttempts() { return attempts; }
    public boolean usable(Instant now) { return usedAt == null && attempts < 5 && expiresAt.isAfter(now); }
    public void failed() { attempts++; }
    public void consume(Instant now) { usedAt = now; }
}
