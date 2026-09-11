package com.objet.jewelry.support;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "custom_requests")
public class CustomRequestEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false, length = 4000)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private CustomRequestStatus status = CustomRequestStatus.SUBMITTED;

    @Column(name = "admin_note", length = 4000)
    private String adminNote;

    @Column(name = "quote_amount")
    private Long quoteAmount;

    @Column(name = "eta_note", length = 500)
    private String etaNote;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    protected CustomRequestEntity() {
    }

    public CustomRequestEntity(UUID userId, String title, String description) {
        this.userId = userId;
        this.title = title;
        this.description = description;
    }

    public UUID getId() {
        return id;
    }

    public UUID getUserId() {
        return userId;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public CustomRequestStatus getStatus() {
        return status;
    }

    public void setStatus(CustomRequestStatus status) {
        this.status = status;
    }

    public String getAdminNote() {
        return adminNote;
    }

    public void setAdminNote(String adminNote) {
        this.adminNote = adminNote;
    }

    public Long getQuoteAmount() {
        return quoteAmount;
    }

    public void setQuoteAmount(Long quoteAmount) {
        this.quoteAmount = quoteAmount;
    }

    public String getEtaNote() {
        return etaNote;
    }

    public void setEtaNote(String etaNote) {
        this.etaNote = etaNote;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void touch() {
        this.updatedAt = Instant.now();
    }
}
