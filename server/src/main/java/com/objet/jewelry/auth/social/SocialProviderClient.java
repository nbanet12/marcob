package com.objet.jewelry.auth.social;

import com.fasterxml.jackson.databind.JsonNode;
import com.objet.jewelry.auth.AuthException;
import java.time.Duration;
import org.springframework.http.*;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.web.client.RestClient;

@Component
public class SocialProviderClient {
    public record Profile(String subject, String email, String name) {}
    private final SocialProperties props;
    private final RestClient http;
    public SocialProviderClient(SocialProperties props) {
        this.props = props;
        var factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(5)); factory.setReadTimeout(Duration.ofSeconds(10));
        this.http = RestClient.builder().requestFactory(factory).build();
    }
    public Profile exchange(String provider, String code, String state) {
        var form = new LinkedMultiValueMap<String, String>();
        form.add("grant_type", "authorization_code"); form.add("client_id", props.clientId(provider));
        form.add("code", code); form.add("redirect_uri", props.redirectUri(provider)); form.add("state", state);
        if (!props.clientSecret(provider).isBlank()) form.add("client_secret", props.clientSecret(provider));
        boolean naver = "naver".equals(provider);
        try {
            JsonNode token = http.post().uri(naver ? "https://nid.naver.com/oauth2.0/token" : "https://kauth.kakao.com/oauth/token")
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED).body(form).retrieve().body(JsonNode.class);
            if (token == null || token.path("access_token").asText().isBlank()) throw new IllegalStateException();
            JsonNode profile = http.get().uri(naver ? "https://openapi.naver.com/v1/nid/me" : "https://kapi.kakao.com/v2/user/me")
                    .headers(h -> h.setBearerAuth(token.path("access_token").asText())).retrieve().body(JsonNode.class);
            if (profile == null) throw new IllegalStateException();
            if (naver) {
                if (!"00".equals(profile.path("resultcode").asText())) throw new IllegalStateException();
                JsonNode data = profile.path("response");
                return requireSubject(new Profile(textual(data.path("id")), textual(data.path("email")),
                        textual(data.path("name"), textual(data.path("nickname"), "네이버 회원"))));
            }
            JsonNode account = profile.path("kakao_account");
            String email = account.path("is_email_valid").asBoolean(false) && account.path("is_email_verified").asBoolean(false)
                    ? textual(account.path("email")) : "";
            return requireSubject(new Profile(textual(profile.path("id")), email,
                    textual(account.path("profile").path("nickname"), "카카오 회원")));
        } catch (Exception ex) {
            // Provider errors can include tokens. Never log or forward their response body.
            throw new AuthException(HttpStatus.BAD_GATEWAY, "소셜 로그인 정보를 확인하지 못했습니다. 다시 시도해 주세요.");
        }
    }
    private Profile requireSubject(Profile profile) {
        if (profile.subject().isBlank() || profile.subject().length() > 255) throw new IllegalStateException();
        return profile;
    }

    static String textual(JsonNode node) {
        return textual(node, "");
    }

    static String textual(JsonNode node, String fallback) {
        if (node == null || node.isMissingNode() || node.isNull()) return fallback;
        if (node.isIntegralNumber()) return node.bigIntegerValue().toString();
        if (node.isNumber()) return node.decimalValue().toPlainString();
        String text = node.asText();
        return text == null || text.isBlank() ? fallback : text;
    }
}
