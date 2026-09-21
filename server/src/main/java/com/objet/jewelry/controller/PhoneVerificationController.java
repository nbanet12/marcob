package com.objet.jewelry.controller;
import com.objet.jewelry.auth.AuthUserPrincipal;
import com.objet.jewelry.auth.dto.UserDto;
import com.objet.jewelry.auth.phone.PhoneVerificationService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
@RestController
@RequestMapping("/api/auth/phone")
public class PhoneVerificationController {
    public record SendRequest(@NotBlank @Size(max = 30) String phone) {}
    public record VerifyRequest(@NotNull UUID challengeId, @NotBlank @Size(max = 20) String code) {}
    private final PhoneVerificationService phones;
    public PhoneVerificationController(PhoneVerificationService phones) { this.phones = phones; }
    @GetMapping("/config") public Map<String, Boolean> config() { return Map.of("enabled", phones.enabled()); }
    @PostMapping("/request") public PhoneVerificationService.Requested send(
            @AuthenticationPrincipal AuthUserPrincipal user, @Valid @RequestBody SendRequest request) {
        return phones.request(user.id(), request.phone());
    }
    @PostMapping("/verify") public UserDto verify(@AuthenticationPrincipal AuthUserPrincipal user, @Valid @RequestBody VerifyRequest request) {
        return phones.verify(user.id(), request.challengeId(), request.code());
    }
}
