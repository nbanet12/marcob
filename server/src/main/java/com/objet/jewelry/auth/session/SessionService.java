package com.objet.jewelry.auth.session;

import com.objet.jewelry.auth.*;
import com.objet.jewelry.auth.dto.*;
import com.objet.jewelry.config.AuthProperties;
import jakarta.servlet.http.*;
import java.time.*;
import java.util.Arrays;
import java.util.UUID;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SessionService {
    public static final String COOKIE = "marcob-refresh";
    private final RefreshSessionRepository sessions;
    private final AppUserRepository users;
    private final JwtService jwt;
    private final AuthProperties props;
    public SessionService(RefreshSessionRepository sessions, AppUserRepository users, JwtService jwt, AuthProperties props) {
        this.sessions = sessions; this.users = users; this.jwt = jwt; this.props = props;
    }
    @Transactional
    public void create(UUID userId, boolean rememberMe, HttpServletResponse response) {
        String raw = SecretTokens.random();
        Instant expires = Instant.now().plus(Duration.ofDays(rememberMe ? props.getRefreshDays() : 1));
        RefreshSession session = new RefreshSession(userId, SecretTokens.hash(raw), expires, rememberMe);
        sessions.save(session);
        cookie(response, raw, session);
    }
    @Transactional
    public AuthResponse refresh(HttpServletRequest request, HttpServletResponse response) {
        requireRequestHeader(request);
        String raw = readCookie(request, COOKIE);
        if (raw == null) throw expired();
        RefreshSession session = sessions.lockByTokenHash(SecretTokens.hash(raw)).orElseThrow(SessionService::expired);
        if (!session.getExpiresAt().isAfter(Instant.now())) throw expired();
        AppUser user = users.findById(session.getUserId()).filter(u -> !u.isWithdrawn()).orElseThrow(SessionService::expired);
        String replacement = SecretTokens.random();
        session.rotate(SecretTokens.hash(replacement));
        sessions.save(session);
        cookie(response, replacement, session);
        return new AuthResponse(jwt.createToken(user), UserDto.from(user));
    }
    @Transactional
    public void logout(HttpServletRequest request, HttpServletResponse response) {
        requireRequestHeader(request);
        String raw = readCookie(request, COOKIE);
        if (raw != null) sessions.lockByTokenHash(SecretTokens.hash(raw)).ifPresent(sessions::delete);
        clear(response);
    }
    @Transactional
    public void revokeAll(UUID userId) { sessions.deleteAllByUserId(userId); }
    public void clear(HttpServletResponse response) {
        response.addHeader(HttpHeaders.SET_COOKIE, ResponseCookie.from(COOKIE, "").httpOnly(true)
                .secure(props.isCookieSecure()).sameSite("Lax").path("/api/auth").maxAge(0).build().toString());
    }
    private void cookie(HttpServletResponse response, String raw, RefreshSession session) {
        var builder = ResponseCookie.from(COOKIE, raw).httpOnly(true).secure(props.isCookieSecure())
                .sameSite("Lax").path("/api/auth");
        if (session.isPersistent()) builder.maxAge(Duration.between(Instant.now(), session.getExpiresAt()));
        response.addHeader(HttpHeaders.SET_COOKIE, builder.build().toString());
        response.setHeader(HttpHeaders.CACHE_CONTROL, "no-store");
    }
    public static String readCookie(HttpServletRequest request, String name) {
        if (request.getCookies() == null) return null;
        return Arrays.stream(request.getCookies()).filter(c -> name.equals(c.getName())).map(Cookie::getValue).findFirst().orElse(null);
    }
    public static void requireRequestHeader(HttpServletRequest request) {
        // Cross-origin forms cannot set this header; CORS permits only the configured frontend.
        if (!"1".equals(request.getHeader("X-Auth-Request")))
            throw new AuthException(HttpStatus.FORBIDDEN, "인증 요청 형식이 올바르지 않습니다.");
    }
    private static AuthException expired() { return new AuthException(HttpStatus.UNAUTHORIZED, "로그인이 필요합니다."); }
}
