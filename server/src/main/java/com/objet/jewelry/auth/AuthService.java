package com.objet.jewelry.auth;

import com.objet.jewelry.auth.dto.AuthResponse;
import com.objet.jewelry.auth.dto.LoginRequest;
import com.objet.jewelry.auth.dto.RegisterRequest;
import com.objet.jewelry.auth.dto.UserDto;
import java.util.Locale;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final AppUserRepository users;
    private final SupabaseAuthClient supabase;

    public AuthService(AppUserRepository users, SupabaseAuthClient supabase) {
        this.users = users;
        this.supabase = supabase;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = normalizeEmail(request.email());
        if (users.existsByEmailIgnoreCase(email)) {
            throw new AuthException(HttpStatus.CONFLICT, "이미 가입된 이메일입니다.");
        }

        UserRole role = users.count() == 0 ? UserRole.ADMIN : UserRole.USER;
        String name = request.name().trim();
        if (name.isEmpty()) {
            name = email.split("@")[0];
        }

        SupabaseAuthClient.CreatedAuthUser created =
                supabase.adminCreateUser(email, request.password(), name);

        AppUser profile = new AppUser(created.id(), email, name, role);
        users.save(profile);

        SupabaseAuthClient.TokenPair token = supabase.signIn(email, request.password());
        return new AuthResponse(token.accessToken(), UserDto.from(profile));
    }

    public AuthResponse login(LoginRequest request) {
        String email = normalizeEmail(request.email());
        SupabaseAuthClient.TokenPair token = supabase.signIn(email, request.password());
        AppUser profile = resolveProfile(token.accessToken());
        return new AuthResponse(token.accessToken(), UserDto.from(profile));
    }

    @Transactional
    public UserDto me(String accessToken) {
        AppUser profile = resolveProfile(accessToken);
        return UserDto.from(profile);
    }

    private AppUser resolveProfile(String accessToken) {
        SupabaseAuthClient.RemoteAuthUser remote = supabase.getUser(accessToken);
        return users.findById(remote.id())
                .orElseGet(() -> users.save(fallbackProfile(remote)));
    }

    private AppUser fallbackProfile(SupabaseAuthClient.RemoteAuthUser remote) {
        String email = remote.email() == null || remote.email().isBlank()
                ? "user-" + remote.id() + "@local.invalid"
                : normalizeEmail(remote.email());
        String name = email.split("@")[0];
        UserRole role = users.count() == 0 ? UserRole.ADMIN : UserRole.USER;
        return new AppUser(remote.id(), email, name, role);
    }

    private static String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
