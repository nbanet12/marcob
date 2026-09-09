package com.objet.jewelry.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.blob")
public record BlobProperties(String readWriteToken) {

    public boolean configured() {
        return readWriteToken != null && !readWriteToken.isBlank();
    }
}
