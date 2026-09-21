package com.objet.jewelry.config;

import java.util.Arrays;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.auth")
public class AuthProperties {

    private String emailDomain = "marcob.studio";
    private String adminEmails = "admin@marcob.studio";
    private String jwtSecret = "local-dev-jwt-secret-change-me-32b";
    private long jwtTtlSeconds = 60L * 15;
    private String bootstrapAdminId = "admin";
    private String bootstrapAdminPassword = "";
    private String bootstrapAdmin2Id = "";
    private String bootstrapAdmin2Password = "";
    private long refreshDays = 30;
    private boolean cookieSecure = true;

    public String getBootstrapAdmin2Id() { return bootstrapAdmin2Id; }
    public void setBootstrapAdmin2Id(String value) { bootstrapAdmin2Id = value; }
    public String getBootstrapAdmin2Password() { return bootstrapAdmin2Password; }
    public void setBootstrapAdmin2Password(String value) { bootstrapAdmin2Password = value; }
    public long getRefreshDays() { return refreshDays; }
    public void setRefreshDays(long value) { refreshDays = value; }
    public boolean isCookieSecure() { return cookieSecure; }
    public void setCookieSecure(boolean value) { cookieSecure = value; }

    public String getEmailDomain() {
        return emailDomain;
    }

    public void setEmailDomain(String emailDomain) {
        this.emailDomain = emailDomain;
    }

    public String getAdminEmails() {
        return adminEmails;
    }

    public void setAdminEmails(String adminEmails) {
        this.adminEmails = adminEmails;
    }

    public String getJwtSecret() {
        return jwtSecret;
    }

    public void setJwtSecret(String jwtSecret) {
        this.jwtSecret = jwtSecret;
    }

    public long getJwtTtlSeconds() {
        return jwtTtlSeconds;
    }

    public void setJwtTtlSeconds(long jwtTtlSeconds) {
        this.jwtTtlSeconds = jwtTtlSeconds;
    }

    public String getBootstrapAdminId() {
        return bootstrapAdminId;
    }

    public void setBootstrapAdminId(String bootstrapAdminId) {
        this.bootstrapAdminId = bootstrapAdminId;
    }

    public String getBootstrapAdminPassword() {
        return bootstrapAdminPassword;
    }

    public void setBootstrapAdminPassword(String bootstrapAdminPassword) {
        this.bootstrapAdminPassword = bootstrapAdminPassword;
    }

    public String normalizeEmail(String email) {
        String normalized = email.trim().toLowerCase(Locale.ROOT);
        if (!normalized.contains("@")) {
            normalized = normalized + "@" + emailDomain;
        }
        return normalized;
    }

    public boolean isAdminEmail(String email) {
        return adminEmailSet().contains(normalizeEmail(email));
    }

    private Set<String> adminEmailSet() {
        return Arrays.stream(adminEmails.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .map(s -> s.toLowerCase(Locale.ROOT))
                .collect(Collectors.toSet());
    }
}
