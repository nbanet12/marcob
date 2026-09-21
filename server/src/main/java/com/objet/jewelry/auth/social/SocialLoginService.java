package com.objet.jewelry.auth.social;

import com.objet.jewelry.auth.*;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SocialLoginService {
    public record Completed(AppUser user, boolean rememberMe, String nextPath) {}
    private final OAuthAttemptRepository attempts;
    private final SocialIdentityRepository identities;
    private final AppUserRepository users;
    private final SocialProviderClient client;
    public SocialLoginService(OAuthAttemptRepository attempts, SocialIdentityRepository identities, AppUserRepository users, SocialProviderClient client) {
        this.attempts = attempts; this.identities = identities; this.users = users; this.client = client;
    }
    @Transactional
    public String begin(String provider, boolean rememberMe, String nextPath) {
        String state = SecretTokens.random();
        attempts.save(new OAuthAttempt(SecretTokens.hash(state), provider, rememberMe, safeNext(nextPath)));
        return state;
    }
    @Transactional(noRollbackFor = AuthException.class)
    public Completed complete(String provider, String code, String state, String browserState) {
        if (state == null || !SecretTokens.equal(state, browserState) || code == null || code.isBlank()) throw invalid();
        OAuthAttempt attempt = attempts.lockByHash(SecretTokens.hash(state)).orElseThrow(SocialLoginService::invalid);
        if (!attempt.usable(provider)) throw invalid();
        attempt.consume();
        SocialProviderClient.Profile remote = client.exchange(provider, code, state);
        // Hash case-sensitive provider IDs so database collation cannot merge distinct identities.
        String subjectHash = SecretTokens.hash(remote.subject());
        var identity = identities.findByProviderAndSubject(provider, subjectHash);
        AppUser user;
        if (identity.isPresent()) {
            user = users.findById(identity.get().getUserId()).filter(u -> !u.isWithdrawn()).orElseThrow(SocialLoginService::invalid);
        } else {
            // Never link by email alone: provider email and local passwords can have different owners.
            String email = remote.email().trim().toLowerCase(java.util.Locale.ROOT);
            if (!email.isBlank() && users.existsByEmailIgnoreCase(email)) {
                throw new AuthException(HttpStatus.CONFLICT, "이미 사용 중인 이메일입니다. 기존 로그인 방법을 이용해 주세요.");
            }
            UUID id = UUID.randomUUID();
            if (email.isBlank()) email = provider + "." + id + "@social.invalid";
            String name = remote.name().isBlank() ? "회원" : remote.name();
            user = users.save(new AppUser(id, email, name.substring(0, Math.min(name.length(), 200)), UserRole.USER));
            identities.save(new SocialIdentity(provider, subjectHash, user.getId()));
        }
        return new Completed(user, attempt.isRememberMe(), attempt.getNextPath());
    }
    public static String safeNext(String next) {
        if (next == null || !next.startsWith("/") || next.startsWith("//") || next.contains("\\") || next.contains("\r") || next.contains("\n") || next.length() > 1800) return "/account";
        return next;
    }
    private static AuthException invalid() { return new AuthException(HttpStatus.BAD_REQUEST, "로그인 요청이 만료되었습니다. 다시 시작해 주세요."); }
}
