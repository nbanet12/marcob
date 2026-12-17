package com.objet.jewelry.controller;

import com.objet.jewelry.auth.AuthUserPrincipal;
import com.objet.jewelry.auth.AuthService;
import com.objet.jewelry.auth.dto.AuthResponse;
import com.objet.jewelry.auth.dto.ChangePasswordRequest;
import com.objet.jewelry.auth.dto.ConsentRequest;
import com.objet.jewelry.auth.dto.DeleteAccountRequest;
import com.objet.jewelry.auth.dto.ForgotPasswordRequest;
import com.objet.jewelry.auth.dto.LoginRequest;
import com.objet.jewelry.auth.dto.RegisterRequest;
import com.objet.jewelry.auth.dto.ResetPasswordRequest;
import com.objet.jewelry.auth.dto.SocialProfileRequest;
import com.objet.jewelry.auth.dto.UpdateProfileRequest;
import com.objet.jewelry.auth.dto.UserDto;
import jakarta.validation.Valid;
import java.util.Map;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final com.objet.jewelry.auth.session.SessionService sessions;
    private final com.objet.jewelry.service.CartService cartService;
    private final com.objet.jewelry.shop.GuestCookieService guestCookies;

    public AuthController(
            AuthService authService,
            com.objet.jewelry.auth.session.SessionService sessions,
            com.objet.jewelry.service.CartService cartService,
            com.objet.jewelry.shop.GuestCookieService guestCookies
    ) {
        this.authService = authService;
        this.sessions = sessions;
        this.cartService = cartService;
        this.guestCookies = guestCookies;
    }

    @PostMapping("/register")
    public AuthResponse register(@Valid @RequestBody RegisterRequest request,
            jakarta.servlet.http.HttpServletRequest httpRequest,
            jakarta.servlet.http.HttpServletResponse response) {
        AuthResponse auth = authService.register(request);
        sessions.create(auth.user().id(), false, response);
        cartService.mergeGuestCart(auth.user().id(), guestCookies.read(httpRequest));
        return auth;
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request,
            jakarta.servlet.http.HttpServletRequest httpRequest,
            jakarta.servlet.http.HttpServletResponse response) {
        AuthResponse auth = authService.login(request);
        sessions.create(auth.user().id(), request.rememberMe(), response);
        cartService.mergeGuestCart(auth.user().id(), guestCookies.read(httpRequest));
        return auth;
    }

    @PostMapping("/refresh")
    public AuthResponse refresh(jakarta.servlet.http.HttpServletRequest request, jakarta.servlet.http.HttpServletResponse response) {
        return sessions.refresh(request, response);
    }

    @PostMapping("/logout")
    public Map<String, Boolean> logout(jakarta.servlet.http.HttpServletRequest request, jakarta.servlet.http.HttpServletResponse response) {
        sessions.logout(request, response);
        return Map.of("ok", true);
    }

    @PostMapping("/forgot")
    public Map<String, Boolean> forgot(@Valid @RequestBody ForgotPasswordRequest request) {
        authService.requestPasswordReset(request);
        return Map.of("ok", true);
    }

    @PostMapping("/reset")
    public Map<String, Boolean> reset(@Valid @RequestBody ResetPasswordRequest request) {
        authService.resetPassword(request);
        return Map.of("ok", true);
    }

    @GetMapping("/me")
    public UserDto me(@AuthenticationPrincipal AuthUserPrincipal principal) {
        return principal.user();
    }

    @PatchMapping("/me")
    public UserDto updateMe(
            @AuthenticationPrincipal AuthUserPrincipal principal,
            @Valid @RequestBody UpdateProfileRequest request
    ) {
        return authService.updateProfile(principal.id(), request);
    }

    @PatchMapping("/consents")
    public UserDto agreeConsents(
            @AuthenticationPrincipal AuthUserPrincipal principal,
            @Valid @RequestBody ConsentRequest request
    ) {
        return authService.agreeConsents(principal.id(), request);
    }

    @PatchMapping("/social-profile")
    public UserDto completeSocialProfile(
            @AuthenticationPrincipal AuthUserPrincipal principal,
            @Valid @RequestBody SocialProfileRequest request
    ) {
        return authService.completeSocialProfile(principal.id(), request);
    }

    @PatchMapping("/password")
    public AuthResponse changePassword(
            @AuthenticationPrincipal AuthUserPrincipal principal,
            @Valid @RequestBody ChangePasswordRequest request,
            jakarta.servlet.http.HttpServletResponse response
    ) {
        AuthResponse auth = authService.changePassword(principal.id(), request);
        sessions.create(principal.id(), false, response);
        return auth;
    }

    @DeleteMapping("/me")
    public Map<String, Boolean> deleteMe(
            @AuthenticationPrincipal AuthUserPrincipal principal,
            @Valid @RequestBody DeleteAccountRequest request,
            jakarta.servlet.http.HttpServletResponse response
    ) {
        authService.deleteAccount(principal.id(), request);
        sessions.clear(response);
        return Map.of("ok", true);
    }
}
