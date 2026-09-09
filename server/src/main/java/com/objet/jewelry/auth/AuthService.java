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
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final AppUserRepository users;
    private final AuthProperties authProps;
    private final PasswordEncoder passwords;
    private final JwtService jwtService;
    private final CartRepository cartRepository;
    private final WishlistRepository wishlistRepository;

    public AuthService(
            AppUserRepository users,
            AuthProperties authProps,
            PasswordEncoder passwords,
            JwtService jwtService,
            CartRepository cartRepository,
            WishlistRepository wishlistRepository
    ) {
        this.users = users;
        this.authProps = authProps;
        this.passwords = passwords;
        this.jwtService = jwtService;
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

        String name = request.name().trim();
        if (name.isEmpty()) {
            name = email.split("@")[0];
        }

        AppUser profile = new AppUser(UUID.randomUUID(), email, name, resolveRoleForNewUser(email));
        Instant now = Instant.now();
        profile.setPasswordHash(passwords.encode(request.password()));
        profile.setAgreedTermsAt(now);
        profile.setAgreedPrivacyAt(now);
        profile.setAgreedThirdPartyAt(now);
        users.save(profile);
        return new AuthResponse(jwtService.createToken(profile), UserDto.from(profile));
    }

    public AuthResponse login(LoginRequest request) {
        String email = authProps.normalizeEmail(request.email());
        AppUser profile = users.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new AuthException(HttpStatus.UNAUTHORIZED, "이메일 또는 비밀번호가 올바르지 않습니다."));
        ensureActive(profile);
        verifyPassword(profile, request.password(), "이메일 또는 비밀번호가 올바르지 않습니다.");
        profile = syncAdminRole(profile);
        return new AuthResponse(jwtService.createToken(profile), UserDto.from(profile));
    }

    @Transactional
    public UserDto updateProfile(UUID userId, UpdateProfileRequest request) {
        AppUser profile = requireActive(userId);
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
        AppUser profile = requireActive(userId);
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
        AppUser profile = requireActive(userId);
        if (request.newPassword().equals(request.currentPassword())) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "새 비밀번호가 현재 비밀번호와 같습니다.");
        }
        verifyPassword(profile, request.currentPassword(), "현재 비밀번호가 올바르지 않습니다.");
        profile.setPasswordHash(passwords.encode(request.newPassword()));
        users.save(profile);
        return new AuthResponse(jwtService.createToken(profile), UserDto.from(profile));
    }

    @Transactional
    public void deleteAccount(UUID userId, DeleteAccountRequest request) {
        AppUser profile = requireActive(userId);
        String email = authProps.normalizeEmail(request.email());
        if (!email.equalsIgnoreCase(profile.getEmail())) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "가입 이메일과 일치하지 않습니다.");
        }
        verifyPassword(profile, request.password(), "비밀번호가 올바르지 않습니다.");

        cartRepository.deleteAllByUserId(userId);
        wishlistRepository.deleteAllByUserId(userId);

        profile.setName("Closed account");
        profile.setEmail("closed." + userId + "@withdrawn.invalid");
        profile.setPasswordHash(null);
        profile.setPhone(null);
        profile.setDefaultZip(null);
        profile.setDefaultAddress(null);
        profile.setDefaultAddressDetail(null);
        profile.setWithdrawnAt(Instant.now());
        users.save(profile);
    }

    private AppUser requireActive(UUID userId) {
        AppUser profile = users.findById(userId)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "회원을 찾을 수 없습니다."));
        ensureActive(profile);
        return profile;
    }

    private void verifyPassword(AppUser profile, String password, String mismatchMessage) {
        if (profile.getPasswordHash() == null || !passwords.matches(password, profile.getPasswordHash())) {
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
