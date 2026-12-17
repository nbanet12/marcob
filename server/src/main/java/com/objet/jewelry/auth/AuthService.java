package com.objet.jewelry.auth;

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
import com.objet.jewelry.auth.phone.PhoneChallengeRepository;
import com.objet.jewelry.auth.social.SocialIdentityRepository;
import com.objet.jewelry.cart.CartRepository;
import com.objet.jewelry.config.AuthProperties;
import com.objet.jewelry.wishlist.WishlistRepository;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.HexFormat;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);
    private static final Duration RESET_TTL = Duration.ofHours(1);
    private static final SecureRandom RANDOM = new SecureRandom();

    private final AppUserRepository users;
    private final AuthProperties authProps;
    private final PasswordEncoder passwords;
    private final JwtService jwtService;
    private final CartRepository cartRepository;
    private final WishlistRepository wishlistRepository;
    private final PasswordResetTokenRepository resetTokens;
    private final PhoneChallengeRepository phoneChallenges;
    private final SocialIdentityRepository socialIdentities;
    private final String publicOrigin;
    private final com.objet.jewelry.auth.session.SessionService sessions;

    public AuthService(
            AppUserRepository users,
            AuthProperties authProps,
            PasswordEncoder passwords,
            JwtService jwtService,
            CartRepository cartRepository,
            WishlistRepository wishlistRepository,
            PasswordResetTokenRepository resetTokens,
            PhoneChallengeRepository phoneChallenges,
            SocialIdentityRepository socialIdentities,
            com.objet.jewelry.auth.session.SessionService sessions,
            @Value("${app.public-origin}") String publicOrigin
    ) {
        this.sessions = sessions;
        this.users = users;
        this.authProps = authProps;
        this.passwords = passwords;
        this.jwtService = jwtService;
        this.cartRepository = cartRepository;
        this.wishlistRepository = wishlistRepository;
        this.resetTokens = resetTokens;
        this.phoneChallenges = phoneChallenges;
        this.socialIdentities = socialIdentities;
        this.publicOrigin = publicOrigin.replaceAll("/$", "");
    }

    @Transactional
    public UserDto createByAdmin(String name, String email, String password, UserRole role) {
        String normalized = authProps.normalizeEmail(email);
        if (users.existsByEmailIgnoreCase(normalized)) {
            throw new AuthException(HttpStatus.CONFLICT, "이미 가입된 이메일입니다.");
        }
        String trimmedName = name == null ? "" : name.trim();
        if (trimmedName.isEmpty()) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "이름을 입력해 주세요.");
        }
        if (password == null || password.length() < 6 || password.length() > 72) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "비밀번호는 6자 이상 72자 이하여야 합니다.");
        }
        AppUser profile = new AppUser(UUID.randomUUID(), normalized, trimmedName, role == null ? UserRole.USER : role);
        Instant now = Instant.now();
        profile.setPasswordHash(passwords.encode(password));
        profile.setAgreedTermsAt(now);
        profile.setAgreedPrivacyAt(now);
        profile.setAgreedThirdPartyAt(now);
        return UserDto.from(users.save(profile));
    }

    @Transactional
    public void deleteByAdmin(UUID userId) {
        AppUser profile = users.findById(userId)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "회원을 찾을 수 없습니다."));
        if (profile.getRole() == UserRole.ADMIN && users.countByRole(UserRole.ADMIN) <= 1) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "마지막 관리자 계정은 삭제할 수 없습니다.");
        }
        sessions.revokeAll(userId);
        cartRepository.deleteAllByUserId(userId);
        wishlistRepository.deleteAllByUserId(userId);
        resetTokens.deleteAllByUserId(userId);
        phoneChallenges.deleteAllByUserId(userId);
        socialIdentities.deleteAllByUserId(userId);
        users.delete(profile);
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

        AppUser profile = new AppUser(UUID.randomUUID(), email, name, UserRole.USER);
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
        return new AuthResponse(jwtService.createToken(profile), UserDto.from(profile));
    }

    @Transactional
    public void requestPasswordReset(ForgotPasswordRequest request) {
        String email = authProps.normalizeEmail(request.email());
        AppUser profile = users.findByEmailIgnoreCase(email).orElse(null);
        if (profile == null || profile.isWithdrawn() || profile.getPasswordHash() == null) {
            return;
        }
        Instant now = Instant.now();
        for (PasswordResetToken previous : resetTokens.findAllByUserIdAndUsedAtIsNull(profile.getId())) {
            previous.markUsed(now);
        }
        byte[] raw = new byte[32];
        RANDOM.nextBytes(raw);
        String token = HexFormat.of().formatHex(raw);
        resetTokens.save(new PasswordResetToken(
                UUID.randomUUID(),
                profile.getId(),
                sha256(token),
                now.plus(RESET_TTL)
        ));
        log.info("[NOTIFY] password-reset email={} link={}/auth/reset?token={}", email, publicOrigin, token);
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        PasswordResetToken reset = resetTokens.findByTokenHash(sha256(request.token().trim()))
                .orElseThrow(() -> new AuthException(HttpStatus.BAD_REQUEST, "재설정 링크가 올바르지 않거나 만료되었습니다."));
        Instant now = Instant.now();
        if (!reset.isUsable(now)) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "재설정 링크가 올바르지 않거나 만료되었습니다.");
        }
        AppUser profile = users.findById(reset.getUserId())
                .orElseThrow(() -> new AuthException(HttpStatus.BAD_REQUEST, "재설정 링크가 올바르지 않거나 만료되었습니다."));
        ensureActive(profile);
        sessions.revokeAll(profile.getId());
        profile.setPasswordHash(passwords.encode(request.newPassword()));
        users.save(profile);
        reset.markUsed(now);
        resetTokens.save(reset);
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
    public UserDto completeSocialProfile(UUID userId, SocialProfileRequest request) {
        AppUser profile = requireActive(userId);
        String name = request.name().trim();
        if (name.isEmpty()) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "이름을 입력해 주세요.");
        }
        String email = authProps.normalizeEmail(request.email());
        if (!email.contains("@") || email.endsWith("@social.invalid")) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "이메일 형식이 올바르지 않습니다.");
        }
        boolean placeholder = profile.getEmail() != null && profile.getEmail().endsWith("@social.invalid");
        if (!placeholder && !email.equalsIgnoreCase(profile.getEmail())) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "이메일은 변경할 수 없습니다.");
        }
        users.findByEmailIgnoreCase(email)
                .filter(other -> !other.getId().equals(profile.getId()))
                .ifPresent(other -> {
                    throw new AuthException(HttpStatus.CONFLICT, "이미 사용 중인 이메일입니다. 기존 로그인 방법을 이용해 주세요.");
                });
        profile.setName(name.substring(0, Math.min(name.length(), 200)));
        if (placeholder) profile.setEmail(email);
        Instant now = Instant.now();
        profile.setAgreedTermsAt(now);
        profile.setAgreedPrivacyAt(now);
        profile.setAgreedThirdPartyAt(now);
        return UserDto.from(users.save(profile));
    }

    @Transactional
    public AuthResponse changePassword(UUID userId, ChangePasswordRequest request) {
        AppUser profile = requireActive(userId);
        if (request.newPassword().equals(request.currentPassword())) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "새 비밀번호가 현재 비밀번호와 같습니다.");
        }
        verifyPassword(profile, request.currentPassword(), "현재 비밀번호가 올바르지 않습니다.");
        sessions.revokeAll(profile.getId());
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

        sessions.revokeAll(userId);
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

    private static String sha256(String value) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException(ex);
        }
    }

}
