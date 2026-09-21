package com.objet.jewelry.auth.social;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "app.social")
public class SocialProperties {
    private String naverClientId = "", naverClientSecret = "", naverRedirectUri = "";
    private String kakaoClientId = "", kakaoClientSecret = "", kakaoRedirectUri = "";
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
    public boolean enabled(String provider) {
        return switch (provider) {
            case "naver" -> !naverClientId.isBlank() && !naverClientSecret.isBlank() && !naverRedirectUri.isBlank();
            case "kakao" -> !kakaoClientId.isBlank() && !kakaoRedirectUri.isBlank();
            default -> false;
        };
    }
    public String clientId(String p) { return p.equals("naver") ? naverClientId : kakaoClientId; }
    public String clientSecret(String p) { return p.equals("naver") ? naverClientSecret : kakaoClientSecret; }
    public String redirectUri(String p) { return p.equals("naver") ? naverRedirectUri : kakaoRedirectUri; }
    private static String trim(String v) { return v == null ? "" : v.trim(); }
}
