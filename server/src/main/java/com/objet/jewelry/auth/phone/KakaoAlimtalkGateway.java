package com.objet.jewelry.auth.phone;

import com.fasterxml.jackson.databind.JsonNode;
import com.objet.jewelry.auth.AuthException;
import java.time.Duration;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

/** Adapter contract for the shop's selected official Alimtalk dealer, not Kakao Login/messaging API. */
@Component
public class KakaoAlimtalkGateway implements PhoneMessageGateway {
    private final String endpoint, token, template;
    private final RestClient client;
    public KakaoAlimtalkGateway(@Value("${app.phone.gateway-url:}") String endpoint,
            @Value("${app.phone.gateway-token:}") String token, @Value("${app.phone.template-id:}") String template) {
        this.endpoint = endpoint; this.token = token; this.template = template;
        var factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(5)); factory.setReadTimeout(Duration.ofSeconds(10));
        client = RestClient.builder().requestFactory(factory).build();
    }
    @Override public boolean enabled() { return endpoint.startsWith("https://") && !token.isBlank() && !template.isBlank(); }
    @Override public void sendCode(UUID requestId, String phone, String code, int expiresInSeconds) {
        if (!enabled()) throw new AuthException(HttpStatus.SERVICE_UNAVAILABLE, "카카오톡 휴대폰 확인 서비스를 준비 중입니다.");
        try {
            JsonNode result = client.post().uri(endpoint).contentType(MediaType.APPLICATION_JSON)
                    .headers(h -> h.setBearerAuth(token)).header("Idempotency-Key", requestId.toString())
                    .body(Map.of("requestId", requestId.toString(), "channel", "KAKAO_ALIMTALK", "templateId", template,
                            "phone", phone, "variables", Map.of("code", code, "expiresInSeconds", expiresInSeconds)))
                    .retrieve().body(JsonNode.class);
            if (result == null || !result.path("accepted").asBoolean(false)) throw new IllegalStateException();
        } catch (Exception ex) {
            // Never log phone numbers, OTPs, credentials, or dealer error bodies.
            throw new AuthException(HttpStatus.BAD_GATEWAY, "인증번호를 발송하지 못했습니다. 잠시 후 다시 시도해 주세요.");
        }
    }
}
