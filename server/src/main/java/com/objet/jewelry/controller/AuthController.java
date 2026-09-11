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

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        return authService.register(request);
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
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

    @PatchMapping("/password")
    public AuthResponse changePassword(
            @AuthenticationPrincipal AuthUserPrincipal principal,
            @Valid @RequestBody ChangePasswordRequest request
    ) {
        return authService.changePassword(principal.id(), request);
    }

    @DeleteMapping("/me")
    public Map<String, Boolean> deleteMe(
            @AuthenticationPrincipal AuthUserPrincipal principal,
            @Valid @RequestBody DeleteAccountRequest request
    ) {
        authService.deleteAccount(principal.id(), request);
        return Map.of("ok", true);
    }
}
