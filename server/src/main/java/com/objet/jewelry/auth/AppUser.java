package com.objet.jewelry.auth;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "app_users")
public class AppUser {

    @Id
    private UUID id;

    @Column(nullable = false, unique = true, length = 320)
    private String email;

    @Column(nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private UserRole role;

    @Column(name = "password_hash", length = 100)
    private String passwordHash;

    @Column(length = 40)
    private String phone;

    private Instant phoneVerifiedAt;
    public Instant getPhoneVerifiedAt() { return phoneVerifiedAt; }
    public void setPhoneVerifiedAt(Instant value) { phoneVerifiedAt = value; }

    @Column(name = "default_zip", length = 10)
    private String defaultZip;

    @Column(name = "default_address", length = 512)
    private String defaultAddress;

    @Column(name = "default_address_detail", length = 255)
    private String defaultAddressDetail;

    @Column(name = "agreed_terms_at")
    private Instant agreedTermsAt;

    @Column(name = "agreed_privacy_at")
    private Instant agreedPrivacyAt;

    @Column(name = "agreed_third_party_at")
    private Instant agreedThirdPartyAt;

    @Column(name = "withdrawn_at")
    private Instant withdrawnAt;

    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    protected AppUser() {
    }

    public AppUser(UUID id, String email, String name, UserRole role) {
        this.id = id;
        this.email = email;
        this.name = name;
        this.role = role;
    }

    public UUID getId() {
        return id;
    }

    public String getEmail() {
        return email;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        if (!java.util.Objects.equals(this.phone, phone)) this.phoneVerifiedAt = null;
        this.phone = phone;
    }

    public String getDefaultZip() {
        return defaultZip;
    }

    public void setDefaultZip(String defaultZip) {
        this.defaultZip = defaultZip;
    }

    public String getDefaultAddress() {
        return defaultAddress;
    }

    public void setDefaultAddress(String defaultAddress) {
        this.defaultAddress = defaultAddress;
    }

    public String getDefaultAddressDetail() {
        return defaultAddressDetail;
    }

    public void setDefaultAddressDetail(String defaultAddressDetail) {
        this.defaultAddressDetail = defaultAddressDetail;
    }

    public Instant getAgreedTermsAt() {
        return agreedTermsAt;
    }

    public void setAgreedTermsAt(Instant agreedTermsAt) {
        this.agreedTermsAt = agreedTermsAt;
    }

    public Instant getAgreedPrivacyAt() {
        return agreedPrivacyAt;
    }

    public void setAgreedPrivacyAt(Instant agreedPrivacyAt) {
        this.agreedPrivacyAt = agreedPrivacyAt;
    }

    public Instant getAgreedThirdPartyAt() {
        return agreedThirdPartyAt;
    }

    public void setAgreedThirdPartyAt(Instant agreedThirdPartyAt) {
        this.agreedThirdPartyAt = agreedThirdPartyAt;
    }

    public UserRole getRole() {
        return role;
    }

    public void setRole(UserRole role) {
        this.role = role;
    }

    public Instant getWithdrawnAt() {
        return withdrawnAt;
    }

    public void setWithdrawnAt(Instant withdrawnAt) {
        this.withdrawnAt = withdrawnAt;
    }

    public boolean isWithdrawn() {
        return withdrawnAt != null;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public void setPasswordHash(String passwordHash) {
        this.passwordHash = passwordHash;
    }
}
