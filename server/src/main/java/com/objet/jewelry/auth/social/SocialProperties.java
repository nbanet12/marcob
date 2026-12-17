package com.objet.jewelry.auth.social;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "app.social")
public class SocialProperties {
    private String naverClientId = "", naverClientSecret = "", naverRedirectUri = "";
    private String kakaoClientId = "", kakaoClientSecret = "", kakaoRedirectUri = "";
    private String googleClientId = "", googleClientSecret = "", googleRedirectUri = "";
    public String getNaverClientId() { return naverClientId; }
    public void setNaverClientId(String v) { naverClientId = trim(v); }
    public String getNaverClientSecret() { return naverClientSecret; }
    public void setNaverClientSecret(String v) { naverClientSecret = trim(v); }
    public String getNaverRedirectUri() { return naverRedirectUri; }
    public void setNaverRedirectUri(String v) { naverRedirectUri = trim(v); }
    public String getKakaoClientId() { return kakaoClientId; }
    public void setKakaoClientId(String v) { kakaoClientId = trim(v); }
    public String getKakaoClientSecret() { return kakaoClientSecret; }
    public void setKakaoClientSecret(String v) { kakaoClientSecret = trim(v); }
    public String getKakaoRedirectUri() { return kakaoRedirectUri; }
    public void setKakaoRedirectUri(String v) { kakaoRedirectUri = trim(v); }
    public String getGoogleClientId() { return googleClientId; }
    public void setGoogleClientId(String v) { googleClientId = trim(v); }
    public String getGoogleClientSecret() { return googleClientSecret; }
    public void setGoogleClientSecret(String v) { googleClientSecret = trim(v); }
    public String getGoogleRedirectUri() { return googleRedirectUri; }
    public void setGoogleRedirectUri(String v) { googleRedirectUri = trim(v); }
    public boolean enabled(String provider) {
        return switch (provider) {
            case "naver" -> !naverClientId.isBlank() && !naverClientSecret.isBlank() && !naverRedirectUri.isBlank();
            case "kakao" -> !kakaoClientId.isBlank() && !kakaoRedirectUri.isBlank();
            case "google" -> !googleClientId.isBlank() && !googleClientSecret.isBlank() && !googleRedirectUri.isBlank();
            default -> false;
        };
    }
    public String clientId(String p) {
        return switch (p) {
            case "naver" -> naverClientId;
            case "kakao" -> kakaoClientId;
            case "google" -> googleClientId;
            default -> "";
        };
    }
    public String clientSecret(String p) {
        return switch (p) {
            case "naver" -> naverClientSecret;
            case "kakao" -> kakaoClientSecret;
            case "google" -> googleClientSecret;
            default -> "";
        };
    }
    public String redirectUri(String p) {
        return switch (p) {
            case "naver" -> naverRedirectUri;
            case "kakao" -> kakaoRedirectUri;
            case "google" -> googleRedirectUri;
            default -> "";
        };
    }
    private static String trim(String v) { return v == null ? "" : v.trim(); }
}
