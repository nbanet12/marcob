package com.objet.jewelry.notification;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.mail")
public class AdminMailProperties {

    private String account = "";
    private String appPassword = "";
    private String from = "";
    private String to = "";
    private String host = "smtp.gmail.com";
    private int port = 587;

    public boolean isReady() {
        return account().contains("@") && appPassword().length() >= 8 && !recipients().isEmpty();
    }

    public String account() {
        return trim(account);
    }

    public String appPassword() {
        return trim(appPassword).replace(" ", "");
    }

    public String from() {
        String value = trim(from);
        return value.isBlank() ? account() : value;
    }

    public List<String> recipients() {
        String raw = trim(to);
        if (raw.isBlank()) {
            raw = account();
        }
        Set<String> unique = new LinkedHashSet<>();
        for (String part : raw.split(",")) {
            String address = part.trim();
            if (address.contains("@")) {
                unique.add(address);
            }
        }
        return List.copyOf(unique);
    }

    public String host() {
        String value = trim(host);
        return value.isBlank() ? "smtp.gmail.com" : value;
    }

    public int port() {
        return port > 0 ? port : 587;
    }

    public void setAccount(String account) {
        this.account = account;
    }

    public void setAppPassword(String appPassword) {
        this.appPassword = appPassword;
    }

    public void setFrom(String from) {
        this.from = from;
    }

    public void setTo(String to) {
        this.to = to;
    }

    public void setHost(String host) {
        this.host = host;
    }

    public void setPort(int port) {
        this.port = port;
    }

    static String trim(String value) {
        return value == null ? "" : value.trim();
    }

    public String skipReason() {
        if (!account().contains("@")) {
            return "GOOGLE_ACCOUNT";
        }
        if (appPassword().length() < 8) {
            return "GOOGLE_APP_PASSWORD";
        }
        return "MAIL_TO";
    }

    public String logLabel() {
        return String.join(",", recipients()).toLowerCase(Locale.ROOT);
    }
}
