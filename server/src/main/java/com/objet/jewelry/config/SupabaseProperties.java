package com.objet.jewelry.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.supabase")
public record SupabaseProperties(String url, String anonKey, String serviceKey) {

    public String normalizedUrl() {
        String base = url == null ? "" : url.trim();
        if (base.endsWith("/")) {
            base = base.substring(0, base.length() - 1);
        }
        return base;
    }

    public String authBase() {
        return normalizedUrl() + "/auth/v1";
    }

    public String storageBase() {
        return normalizedUrl() + "/storage/v1";
    }

    public String publicObjectUrl(String bucket, String objectPath) {
        return normalizedUrl() + "/storage/v1/object/public/" + bucket + "/" + objectPath;
    }
}
