package com.objet.jewelry.auth;

import com.objet.jewelry.auth.dto.AuthResponse;
import com.objet.jewelry.auth.dto.ChangePasswordRequest;
import com.objet.jewelry.auth.dto.ConsentRequest;
import com.objet.jewelry.auth.dto.DeleteAccountRequest;
import com.objet.jewelry.auth.dto.LoginRequest;
import com.objet.jewelry.auth.dto.RegisterRequest;
import com.objet.jewelry.auth.dto.UpdateProfileRequest;
import com.objet.jewelry.auth.dto.UserDto;
import com.objet.jewelry.cart.CartRepository;
import com.objet.jewelry.config.AuthProperties;
import com.objet.jewelry.wishlist.WishlistRepository;
import java.time.Instant;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final AppUserRepository users;
    private final SupabaseAuthClient supabase;
    private final AuthProperties authProps;
    private final CartRepository cartRepository;
    private final WishlistRepository wishlistRepository;

    public AuthService(
            AppUserRepository users,
            SupabaseAuthClient supabase,
            AuthProperties authProps,
            CartRepository cartRepository,
            WishlistRepository wishlistRepository
    ) {
        this.users = users;
        this.supabase = supabase;
        this.authProps = authProps;
        this.cartRepository = cartRepository;
        this.wishlistRepository = wishlistRepository;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = authProps.normalizeEmail(request.email());
        if (users.existsByEmailIgnoreCase(email)) {
            throw new AuthException(HttpStatus.CONFLICT, "이미 가입된 이메일입니다.");
        }

        if (!request.allRequiredConsents()) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "필수 약관에 모두 동의해 주세요.");
        }

        UserRole role = resolveRoleForNewUser(email);
        String name = request.name().trim();
        if (name.isEmpty()) {
            name = email.split("@")[0];
        }

        SupabaseAuthClient.CreatedAuthUser created =
                supabase.adminCreateUser(email, request.password(), name);

        AppUser profile = new AppUser(created.id(), email, name, role);
        Instant now = Instant.now();
        profile.setAgreedTermsAt(now);
        profile.setAgreedPrivacyAt(now);
        profile.setAgreedThirdPartyAt(now);
        users.save(profile);

        SupabaseAuthClient.TokenPair token = supabase.signIn(email, request.password());
        return new AuthResponse(token.accessToken(), UserDto.from(profile));
    }

    public AuthResponse login(LoginRequest request) {
        String email = authProps.normalizeEmail(request.email());
        SupabaseAuthClient.TokenPair token = supabase.signIn(email, request.password());
        AppUser profile = syncAdminRole(resolveProfile(token.accessToken()));
        ensureActive(profile);
        return new AuthResponse(token.accessToken(), UserDto.from(profile));
    }

    @Transactional
    public UserDto me(String accessToken) {
        AppUser profile = syncAdminRole(resolveProfile(accessToken));
        ensureActive(profile);
        return UserDto.from(profile);
    }

    @Transactional
    public UserDto updateProfile(UUID userId, UpdateProfileRequest request) {
        AppUser profile = users.findById(userId)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "회원을 찾을 수 없습니다."));
        ensureActive(profile);
        if (request.name() != null && !request.name().isBlank()) {
            profile.setName(request.name().trim());
        }
        if (request.phone() != null) {
            profile.setPhone(blankToNull(request.phone()));
        }
        if (request.defaultZip() != null) {
            profile.setDefaultZip(blankToNull(request.defaultZip()));
        }
        if (request.defaultAddress() != null) {
            profile.setDefaultAddress(blankToNull(request.defaultAddress()));
        }
        if (request.defaultAddressDetail() != null) {
            profile.setDefaultAddressDetail(blankToNull(request.defaultAddressDetail()));
        }
        return UserDto.from(users.save(profile));
    }

    @Transactional
    public UserDto agreeConsents(UUID userId, ConsentRequest request) {
        AppUser profile = users.findById(userId)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "회원을 찾을 수 없습니다."));
        ensureActive(profile);
        Instant now = Instant.now();
        if (Boolean.TRUE.equals(request.agreedTerms())) {
            profile.setAgreedTermsAt(now);
        }
        if (Boolean.TRUE.equals(request.agreedPrivacy())) {
            profile.setAgreedPrivacyAt(now);
        }
        if (Boolean.TRUE.equals(request.agreedThirdParty())) {
            profile.setAgreedThirdPartyAt(now);
        }
        return UserDto.from(users.save(profile));
    }

    @Transactional
    public AuthResponse changePassword(UUID userId, ChangePasswordRequest request) {
        AppUser profile = users.findById(userId)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "회원을 찾을 수 없습니다."));
        ensureActive(profile);
        if (request.newPassword().equals(request.currentPassword())) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "새 비밀번호가 현재 비밀번호와 같습니다.");
        }
        verifyPassword(profile.getEmail(), request.currentPassword(), "현재 비밀번호가 올바르지 않습니다.");
        supabase.adminUpdatePassword(userId, request.newPassword());
        SupabaseAuthClient.TokenPair token = supabase.signIn(profile.getEmail(), request.newPassword());
        return new AuthResponse(token.accessToken(), UserDto.from(profile));
    }

    @Transactional
    public void deleteAccount(UUID userId, DeleteAccountRequest request) {
        AppUser profile = users.findById(userId)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "회원을 찾을 수 없습니다."));
        ensureActive(profile);
        String email = authProps.normalizeEmail(request.email());
        if (!email.equalsIgnoreCase(profile.getEmail())) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "가입 이메일과 일치하지 않습니다.");
        }
        verifyPassword(profile.getEmail(), request.password(), "비밀번호가 올바르지 않습니다.");

        cartRepository.deleteAllByUserId(userId);
        wishlistRepository.deleteAllByUserId(userId);

        profile.setName("Closed account");
        profile.setEmail("closed." + userId + "@withdrawn.invalid");
        profile.setPhone(null);
        profile.setDefaultZip(null);
        profile.setDefaultAddress(null);
        profile.setDefaultAddressDetail(null);
        profile.setWithdrawnAt(Instant.now());
        users.save(profile);

        try {
            supabase.adminDeleteUser(userId);
        } catch (AuthException ex) {
            log.warn("Supabase auth user delete failed for {}: {}", userId, ex.getMessage());
        }
    }

    private void verifyPassword(String email, String password, String mismatchMessage) {
        try {
            supabase.signIn(email, password);
        } catch (AuthException ex) {
            throw new AuthException(HttpStatus.UNAUTHORIZED, mismatchMessage);
        }
    }

    private void ensureActive(AppUser profile) {
        if (profile.isWithdrawn()) {
            throw new AuthException(HttpStatus.UNAUTHORIZED, "닫힌 계정입니다.");
        }
    }

    private static String blankToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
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
        String name = remote.name() == null || remote.name().isBlank()
                ? email.split("@")[0]
                : remote.name().trim();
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
