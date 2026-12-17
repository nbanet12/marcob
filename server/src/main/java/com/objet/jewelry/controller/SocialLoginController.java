package com.objet.jewelry.controller;

import com.objet.jewelry.auth.*;
import com.objet.jewelry.auth.session.SessionService;
import com.objet.jewelry.auth.social.*;
import com.objet.jewelry.config.AuthProperties;
import jakarta.servlet.http.*;
import java.io.IOException;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.util.UriComponentsBuilder;

@RestController
@RequestMapping("/api/auth/oauth")
public class SocialLoginController {
    private final SocialProperties props;
    private final SocialLoginService social;
    private final SessionService sessions;
    private final AuthProperties auth;
    private final com.objet.jewelry.service.CartService cartService;
    private final com.objet.jewelry.shop.GuestCookieService guestCookies;
    private final String origin;
    public SocialLoginController(SocialProperties props, SocialLoginService social, SessionService sessions, AuthProperties auth,
            com.objet.jewelry.service.CartService cartService,
            com.objet.jewelry.shop.GuestCookieService guestCookies,
            @Value("${app.public-origin}") String origin) {
        this.props = props; this.social = social; this.sessions = sessions; this.auth = auth;
        this.cartService = cartService;
        this.guestCookies = guestCookies;
        this.origin = origin.replaceAll("/$", "");
    }
    @GetMapping("/providers")
    public Map<String, Boolean> providers() {
        return Map.of("naver", props.enabled("naver"), "kakao", props.enabled("kakao"), "google", props.enabled("google"));
    }
    @GetMapping("/{provider}/start")
    public void start(@PathVariable String provider, @RequestParam(defaultValue = "false") boolean rememberMe,
            @RequestParam(defaultValue = "/account") String next, HttpServletResponse response) throws IOException {
        if (!props.enabled(provider)) throw new AuthException(HttpStatus.SERVICE_UNAVAILABLE, "해당 소셜 로그인을 준비 중입니다.");
        String state = social.begin(provider, rememberMe, next);
        stateCookie(response, state, 600);
        String endpoint = switch (provider) {
            case "naver" -> "https://nid.naver.com/oauth2.0/authorize";
            case "kakao" -> "https://kauth.kakao.com/oauth/authorize";
            case "google" -> "https://accounts.google.com/o/oauth2/v2/auth";
            default -> throw new AuthException(HttpStatus.BAD_REQUEST, "지원하지 않는 로그인입니다.");
        };
        UriComponentsBuilder authorize = UriComponentsBuilder.fromUriString(endpoint).queryParam("response_type", "code")
                .queryParam("client_id", props.clientId(provider)).queryParam("redirect_uri", props.redirectUri(provider))
                .queryParam("state", state);
        if ("google".equals(provider)) {
            authorize.queryParam("scope", "openid email profile").queryParam("prompt", "select_account");
        }
        response.sendRedirect(authorize.build().encode().toUriString());
    }
    @GetMapping("/{provider}/callback")
    public void callback(@PathVariable String provider, @RequestParam(required = false) String code,
            @RequestParam(required = false) String state, @RequestParam(required = false) String error,
            HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.setHeader(HttpHeaders.CACHE_CONTROL, "no-store");
        response.setHeader("Referrer-Policy", "no-referrer");
        String browserState = SessionService.readCookie(request, "marcob-oauth-state");
        stateCookie(response, "", 0);
        try {
            if (!props.enabled(provider) || error != null) throw new AuthException(HttpStatus.BAD_REQUEST, "로그인이 취소되었습니다.");
            var completed = social.complete(provider, code, state, browserState);
            sessions.create(completed.user().getId(), completed.rememberMe(), response);
            cartService.mergeGuestCart(completed.user().getId(), guestCookies.read(request));
            response.sendRedirect(UriComponentsBuilder.fromUriString(origin + "/login").queryParam("oauth", "success")
                    .queryParam("next", completed.nextPath()).build().encode().toUriString());
        } catch (AuthException ex) {
            String reason = ex.getStatus() == HttpStatus.CONFLICT ? "email_exists" : "failed";
            response.sendRedirect(origin + "/login?oauth_error=" + reason);
        }
    }
    private void stateCookie(HttpServletResponse response, String state, long age) {
        response.addHeader(HttpHeaders.SET_COOKIE, ResponseCookie.from("marcob-oauth-state", state)
                .httpOnly(true).secure(auth.isCookieSecure()).sameSite("Lax").path("/api/auth/oauth").maxAge(age).build().toString());
    }
}
