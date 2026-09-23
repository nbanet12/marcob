package com.objet.jewelry.shop;

import com.objet.jewelry.auth.SecretTokens;
import com.objet.jewelry.auth.session.SessionService;
import com.objet.jewelry.config.AuthProperties;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.time.Duration;
import java.util.regex.Pattern;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Service;

@Service
public class GuestCookieService {

    public static final String COOKIE = "marcob-guest";
    private static final Duration TTL = Duration.ofDays(180);
    private static final Pattern VALUE = Pattern.compile("[A-Za-z0-9_-]{20,64}");

    private final AuthProperties props;

    public GuestCookieService(AuthProperties props) {
        this.props = props;
    }

    public String readOrCreate(HttpServletRequest request, HttpServletResponse response) {
        String existing = SessionService.readCookie(request, COOKIE);
        if (isValid(existing)) {
            return existing;
        }
        String created = SecretTokens.random();
        write(response, created);
        return created;
    }

    public String read(HttpServletRequest request) {
        String existing = SessionService.readCookie(request, COOKIE);
        return isValid(existing) ? existing : null;
    }

    private void write(HttpServletResponse response, String value) {
        response.addHeader(HttpHeaders.SET_COOKIE, ResponseCookie.from(COOKIE, value)
                .httpOnly(true)
                .secure(props.isCookieSecure())
                .sameSite("Lax")
                .path("/api")
                .maxAge(TTL)
                .build()
                .toString());
    }

    static boolean isValid(String value) {
        return value != null && VALUE.matcher(value).matches();
    }
}
