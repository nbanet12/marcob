package com.objet.jewelry.cms;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "site_content")
public class SiteContentEntity {

    @Id
    @Column(length = 40)
    private String id;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String payload = "{}";

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    protected SiteContentEntity() {
    }

    public SiteContentEntity(String id, String payload) {
        this.id = id;
        this.payload = payload;
        this.updatedAt = Instant.now();
    }

    public String getId() {
        return id;
    }

    public String getPayload() {
        return payload;
    }

    public void setPayload(String payload) {
        this.payload = payload;
        this.updatedAt = Instant.now();
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
