package com.objet.jewelry.shop;

import com.objet.jewelry.auth.AuthUserPrincipal;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
public class ShopActorResolver {

    private final GuestCookieService guestCookies;

    public ShopActorResolver(GuestCookieService guestCookies) {
        this.guestCookies = guestCookies;
    }

    public ShopActor resolve(HttpServletRequest request, HttpServletResponse response) {
        String guestKey = guestCookies.readOrCreate(request, response);
        AuthUserPrincipal principal = principal();
        if (principal != null) {
            return ShopActor.member(principal.id(), guestKey);
        }
        return ShopActor.guest(guestKey);
    }

    private static AuthUserPrincipal principal() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof AuthUserPrincipal principal) {
            return principal;
        }
        return null;
    }
}
