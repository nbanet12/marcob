package com.objet.jewelry.auth;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.objet.jewelry.auth.phone.*;
import com.objet.jewelry.auth.social.*;
import jakarta.servlet.http.Cookie;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicReference;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {"app.auth.cookie-secure=false", "app.auth.admin-emails=privileged@example.test"})
@AutoConfigureMockMvc
class AuthFlowsIntegrationTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired AppUserRepository users;
    @Autowired PasswordEncoder passwords;
    @Autowired JwtService jwt;
    @Autowired PhoneVerificationService phones;
    @Autowired PhoneChallengeRepository challenges;
    @Autowired SocialLoginService social;
    @MockitoBean PhoneMessageGateway gateway;
    @MockitoBean SocialProviderClient provider;
    private AppUser user;

    @BeforeEach void setup() {
        user = new AppUser(UUID.randomUUID(), UUID.randomUUID() + "@example.test", "Test", UserRole.USER);
        user.setPasswordHash(passwords.encode("secure-test-password"));
        users.save(user);
        when(gateway.enabled()).thenReturn(true);
    }

    @Test void rememberCookieRotatesRejectsReplayAndRevokesOnLogout() throws Exception {
        var login = mvc.perform(post("/api/auth/login").contentType("application/json")
                .content(json.writeValueAsString(java.util.Map.of("email", user.getEmail(), "password", "secure-test-password", "rememberMe", true))))
                .andExpect(status().isOk()).andReturn();
        Cookie original = login.getResponse().getCookie("marcob-refresh");
        assertThat(original).isNotNull();
        assertThat(original.isHttpOnly()).isTrue();
        assertThat(original.getMaxAge()).isGreaterThan(0);
        mvc.perform(post("/api/auth/refresh").cookie(original)).andExpect(status().isForbidden());
        var refreshed = mvc.perform(post("/api/auth/refresh").cookie(original).header("X-Auth-Request", "1"))
                .andExpect(status().isOk()).andExpect(jsonPath("user.id").value(user.getId().toString())).andReturn();
        Cookie rotated = refreshed.getResponse().getCookie("marcob-refresh");
        assertThat(rotated.getValue()).isNotEqualTo(original.getValue());
        mvc.perform(post("/api/auth/refresh").cookie(original).header("X-Auth-Request", "1")).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/auth/logout").cookie(rotated).header("X-Auth-Request", "1")).andExpect(status().isOk());
        mvc.perform(post("/api/auth/refresh").cookie(rotated).header("X-Auth-Request", "1")).andExpect(status().isUnauthorized());
    }

    @Test void publicSignupCannotClaimAdminEmail() throws Exception {
        String email = "privileged@example.test";
        mvc.perform(post("/api/auth/register").contentType("application/json").content(json.writeValueAsString(java.util.Map.of(
                "email", email, "password", "test-password", "name", "User", "agreedTerms", true, "agreedPrivacy", true, "agreedThirdParty", true))))
                .andExpect(status().isOk()).andExpect(jsonPath("user.role").value("USER"));
        mvc.perform(post("/api/auth/login").contentType("application/json").content(json.writeValueAsString(java.util.Map.of(
                "email", email, "password", "test-password"))))
                .andExpect(status().isOk()).andExpect(jsonPath("user.role").value("USER"));
    }

    @Test void phoneCodeIsSingleUseAndCannotBeUsedByAnotherUser() {
        AtomicReference<String> sent = new AtomicReference<>();
        doAnswer(call -> { sent.set(call.getArgument(2)); return null; }).when(gateway).sendCode(any(), anyString(), anyString(), anyInt());
        var challenge = phones.request(user.getId(), "010-1234-5678");
        assertThat(challenges.findById(challenge.challengeId()).orElseThrow().getCodeHash()).isNotEqualTo(sent.get());
        assertThatThrownBy(() -> phones.verify(UUID.randomUUID(), challenge.challengeId(), sent.get())).isInstanceOf(AuthException.class);
        var verified = phones.verify(user.getId(), challenge.challengeId(), sent.get());
        assertThat(verified.phone()).isEqualTo("01012345678");
        assertThat(verified.phoneVerifiedAt()).isNotNull();
        assertThatThrownBy(() -> phones.verify(user.getId(), challenge.challengeId(), sent.get())).isInstanceOf(AuthException.class);
    }

    @Test void failedOtpAttemptsPersistAndLockAfterFiveFailures() {
        AtomicReference<String> sent = new AtomicReference<>();
        doAnswer(call -> { sent.set(call.getArgument(2)); return null; }).when(gateway).sendCode(any(), anyString(), anyString(), anyInt());
        var challenge = phones.request(user.getId(), "01087654321");
        String wrong = "000000".equals(sent.get()) ? "111111" : "000000";
        for (int i = 0; i < 5; i++) assertThatThrownBy(() -> phones.verify(user.getId(), challenge.challengeId(), wrong)).isInstanceOf(AuthException.class);
        assertThat(challenges.findById(challenge.challengeId()).orElseThrow().getAttempts()).isEqualTo(5);
        assertThatThrownBy(() -> phones.verify(user.getId(), challenge.challengeId(), sent.get())).isInstanceOf(AuthException.class);
        assertThatThrownBy(() -> phones.request(user.getId(), "01011112222")).isInstanceOf(AuthException.class);
    }

    @Test void oauthIsBoundToBrowserProviderAndSingleUseState() {
        String subject = UUID.randomUUID().toString();
        when(provider.exchange(eq("naver"), anyString(), anyString())).thenReturn(new SocialProviderClient.Profile(subject, "", "Test"));
        String state = social.begin("naver", true, "//untrusted.example");
        assertThatThrownBy(() -> social.complete("naver", "code", state, "wrong-browser")).isInstanceOf(AuthException.class);
        assertThatThrownBy(() -> social.complete("kakao", "code", state, state)).isInstanceOf(AuthException.class);
        verifyNoInteractions(provider);
        var completed = social.complete("naver", "code", state, state);
        assertThat(completed.user().getRole()).isEqualTo(UserRole.USER);
        assertThat(completed.nextPath()).isEqualTo("/account");
        assertThatThrownBy(() -> social.complete("naver", "code", state, state)).isInstanceOf(AuthException.class);
        verify(provider, times(1)).exchange("naver", "code", state);
    }

    @Test void oauthDoesNotMergeIntoExistingEmailAccount() {
        when(provider.exchange(eq("kakao"), anyString(), anyString())).thenReturn(new SocialProviderClient.Profile("existing-email", user.getEmail(), "Test"));
        String state = social.begin("kakao", false, "/account");
        assertThatThrownBy(() -> social.complete("kakao", "code", state, state))
                .isInstanceOf(AuthException.class).hasMessageContaining("기존 로그인");
    }

    @Test void otpServiceFailsClosedUntilDealerConfigured() {
        when(gateway.enabled()).thenReturn(false);
        assertThatThrownBy(() -> phones.request(user.getId(), "01012345678")).isInstanceOf(AuthException.class);
        verify(gateway, never()).sendCode(any(), anyString(), anyString(), anyInt());
    }
}
