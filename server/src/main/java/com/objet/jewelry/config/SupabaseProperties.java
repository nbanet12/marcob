package com.objet.jewelry.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.supabase")
public record SupabaseProperties(String url, String anonKey, String serviceKey) {

    public String authBase() {
        String base = url == null ? "" : url.trim();
        if (base.endsWith("/")) {
            base = base.substring(0, base.length() - 1);
        }
        return base + "/auth/v1";
    }
}
