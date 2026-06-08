package com.objet.jewelry.auth;

import com.objet.jewelry.auth.dto.AuthResponse;
import com.objet.jewelry.auth.dto.LoginRequest;
import com.objet.jewelry.auth.dto.RegisterRequest;
import com.objet.jewelry.auth.dto.UserDto;
import com.objet.jewelry.config.AuthProperties;
import java.util.UUID;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final AppUserRepository users;
    private final SupabaseAuthClient supabase;
    private final AuthProperties authProps;

    public AuthService(AppUserRepository users, SupabaseAuthClient supabase, AuthProperties authProps) {
        this.users = users;
        this.supabase = supabase;
        this.authProps = authProps;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = authProps.normalizeEmail(request.email());
        if (users.existsByEmailIgnoreCase(email)) {
            throw new AuthException(HttpStatus.CONFLICT, "이미 가입된 이메일입니다.");
        }

        UserRole role = resolveRoleForNewUser(email);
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
        String email = authProps.normalizeEmail(request.email());
        SupabaseAuthClient.TokenPair token = supabase.signIn(email, request.password());
        AppUser profile = syncAdminRole(resolveProfile(token.accessToken()));
        return new AuthResponse(token.accessToken(), UserDto.from(profile));
    }

    @Transactional
    public UserDto me(String accessToken) {
        AppUser profile = syncAdminRole(resolveProfile(accessToken));
        return UserDto.from(profile);
    }

    private AppUser resolveProfile(String accessToken) {
        SupabaseAuthClient.RemoteAuthUser remote = supabase.getUser(accessToken);
        return users.findById(remote.id()).orElseGet(() -> {
            try {
                return users.save(fallbackProfile(remote));
            } catch (DataIntegrityViolationException ex) {
                return users.findById(remote.id())
                        .orElseThrow(() -> new AuthException(HttpStatus.CONFLICT, "프로필 동기화에 실패했습니다."));
            }
        });
    }

    private AppUser fallbackProfile(SupabaseAuthClient.RemoteAuthUser remote) {
        String email = remote.email() == null || remote.email().isBlank()
                ? "user-" + remote.id() + "@local.invalid"
                : authProps.normalizeEmail(remote.email());
        String name = email.split("@")[0];
        return new AppUser(remote.id(), email, name, resolveRoleForNewUser(email));
    }

    private UserRole resolveRoleForNewUser(String email) {
        if (authProps.isAdminEmail(email)) {
            return UserRole.ADMIN;
        }
        return users.count() == 0 ? UserRole.ADMIN : UserRole.USER;
    }

    private AppUser syncAdminRole(AppUser profile) {
        if (authProps.isAdminEmail(profile.getEmail()) && profile.getRole() != UserRole.ADMIN) {
            profile.setRole(UserRole.ADMIN);
            return users.save(profile);
        }
        return profile;
    }
}
