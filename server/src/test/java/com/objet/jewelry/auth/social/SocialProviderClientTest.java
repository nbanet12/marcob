package com.objet.jewelry.auth.social;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class SocialProviderClientTest {
    private final ObjectMapper mapper = new ObjectMapper();

    @Test
    void kakaoNumericUserIdBecomesSubject() throws Exception {
        var profile = mapper.readTree("""
                {"id": 1234567890123, "kakao_account": {
                  "is_email_valid": true, "is_email_verified": true, "email": "user@example.com",
                  "profile": {"nickname": "별명"}
                }}""");
        assertThat(SocialProviderClient.textual(profile.path("id"))).isEqualTo("1234567890123");
        assertThat(SocialProviderClient.textual(profile.path("kakao_account").path("email"))).isEqualTo("user@example.com");
        assertThat(SocialProviderClient.textual(profile.path("kakao_account").path("profile").path("nickname"), "카카오 회원"))
                .isEqualTo("별명");
    }

    @Test
    void missingKakaoNicknameFallsBack() throws Exception {
        var profile = mapper.readTree("{\"id\": 1, \"kakao_account\": {}}");
        assertThat(SocialProviderClient.textual(profile.path("kakao_account").path("profile").path("nickname"), "카카오 회원"))
                .isEqualTo("카카오 회원");
    }
}
