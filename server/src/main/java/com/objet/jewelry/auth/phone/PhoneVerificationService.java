package com.objet.jewelry.auth.phone;

import com.objet.jewelry.auth.*;
import com.objet.jewelry.auth.dto.UserDto;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.UUID;
import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PhoneVerificationService {
    public record Requested(UUID challengeId, Instant expiresAt, int resendAfterSeconds) {}
    private final PhoneChallengeRepository challenges;
    private final EntityManager entityManager;
    private final PhoneMessageGateway gateway;
    private final PasswordEncoder passwords;
    private final SecureRandom random = new SecureRandom();
    public PhoneVerificationService(PhoneChallengeRepository challenges, EntityManager entityManager,
            PhoneMessageGateway gateway, PasswordEncoder passwords) {
        this.challenges = challenges; this.entityManager = entityManager; this.gateway = gateway; this.passwords = passwords;
    }
    public boolean enabled() { return gateway.enabled(); }
    @Transactional
    public Requested request(UUID userId, String input) {
        if (!gateway.enabled()) throw new AuthException(HttpStatus.SERVICE_UNAVAILABLE, "카카오톡 휴대폰 확인 서비스를 준비 중입니다.");
        activeUser(userId); // Serializes requests and verification for this account across server instances.
        String phone = normalize(input);
        Instant now = Instant.now();
        var previous = challenges.findFirstByUserIdOrderByCreatedAtDesc(userId);
        if (previous.filter(c -> c.getCreatedAt().isAfter(now.minusSeconds(60))).isPresent()
                || challenges.countByPhoneAndCreatedAtAfter(phone, now.minusSeconds(60)) > 0
                || challenges.countByUserIdAndCreatedAtAfter(userId, now.minusSeconds(86400)) >= 10
                || challenges.countByPhoneAndCreatedAtAfter(phone, now.minusSeconds(86400)) >= 10)
            throw new AuthException(HttpStatus.TOO_MANY_REQUESTS, "발송 횟수를 초과했습니다. 잠시 후 다시 시도해 주세요.");
        String code = String.format("%06d", random.nextInt(1_000_000));
        PhoneChallenge challenge = new PhoneChallenge(userId, phone, passwords.encode(code), now);
        gateway.sendCode(challenge.getId(), phone, code, 300);
        previous.ifPresent(c -> c.consume(now));
        challenges.save(challenge);
        return new Requested(challenge.getId(), challenge.getExpiresAt(), 60);
    }
    @Transactional(noRollbackFor = AuthException.class)
    public UserDto verify(UUID userId, UUID challengeId, String code) {
        AppUser user = activeUser(userId);
        PhoneChallenge challenge = challenges.lockById(challengeId).orElseThrow(PhoneVerificationService::invalid);
        Instant now = Instant.now();
        if (!challenge.getUserId().equals(userId) || !challenge.usable(now)) throw invalid();
        if (!code.matches("[0-9]{6}") || !passwords.matches(code, challenge.getCodeHash())) {
            challenge.failed();
            challenges.save(challenge);
            throw invalid();
        }
        challenge.consume(now);
        user.setPhone(challenge.getPhone());
        user.setPhoneVerifiedAt(now);
        return UserDto.from(user);
    }
    private AppUser activeUser(UUID id) {
        AppUser user = entityManager.find(AppUser.class, id, LockModeType.PESSIMISTIC_WRITE);
        if (user == null || user.isWithdrawn()) throw new AuthException(HttpStatus.UNAUTHORIZED, "로그인이 필요합니다.");
        return user;
    }
    static String normalize(String value) {
        String digits = value == null ? "" : value.replaceAll("[\\s()-]", "");
        if (digits.startsWith("+82")) digits = "0" + digits.substring(3);
        if (!digits.matches("010[0-9]{8}")) throw new AuthException(HttpStatus.BAD_REQUEST, "010으로 시작하는 휴대폰 번호를 입력해 주세요.");
        return digits;
    }
    private static AuthException invalid() { return new AuthException(HttpStatus.BAD_REQUEST, "인증번호가 틀렸거나 만료되었습니다. 5회 실패하면 다시 발송해 주세요."); }
}
