package com.objet.jewelry.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.toss")
public record TossProperties(String secretKey, String clientKey) {

    public boolean isConfigured() {
        return secretKey != null && !secretKey.isBlank()
                && clientKey != null && !clientKey.isBlank();
    }
}
