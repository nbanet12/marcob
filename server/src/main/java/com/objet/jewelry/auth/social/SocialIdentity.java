package com.objet.jewelry.auth.social;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "auth_social_identities", uniqueConstraints = @UniqueConstraint(columnNames = {"provider", "subject"}))
public class SocialIdentity {
    @Id private UUID id;
    @Column(nullable = false, length = 20) private String provider;
    @Column(nullable = false, length = 255) private String subject;
    @Column(nullable = false) private UUID userId;
    protected SocialIdentity() {}
    public SocialIdentity(String provider, String subject, UUID userId) {
        this.id = UUID.randomUUID(); this.provider = provider; this.subject = subject; this.userId = userId;
    }
    public UUID getUserId() { return userId; }
}
