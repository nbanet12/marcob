package com.objet.jewelry.service;

import com.objet.jewelry.auth.AppUser;
import com.objet.jewelry.auth.AppUserRepository;
import com.objet.jewelry.auth.UserRole;
import com.objet.jewelry.coupon.AdminCouponRequest;
import com.objet.jewelry.coupon.CouponDiscount;
import com.objet.jewelry.coupon.CouponDiscountType;
import com.objet.jewelry.coupon.CouponDto;
import com.objet.jewelry.coupon.CouponEntity;
import com.objet.jewelry.coupon.CouponGrantEntity;
import com.objet.jewelry.coupon.CouponGrantRepository;
import com.objet.jewelry.coupon.CouponMemberDetail;
import com.objet.jewelry.coupon.CouponMemberDto;
import com.objet.jewelry.coupon.CouponUseDto;
import com.objet.jewelry.coupon.CouponPreviewResponse;
import com.objet.jewelry.coupon.CouponRedemptionEntity;
import com.objet.jewelry.coupon.CouponRedemptionRepository;
import com.objet.jewelry.coupon.CouponRepository;
import com.objet.jewelry.order.OrderEntity;
import com.objet.jewelry.order.OrderRepository;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Comparator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CouponService {

    private static final ZoneId SEOUL = ZoneId.of("Asia/Seoul");

    private final CouponRepository coupons;
    private final CouponRedemptionRepository redemptions;
    private final CouponGrantRepository grants;
    private final AppUserRepository users;
    private final OrderRepository orders;

    public CouponService(
            CouponRepository coupons,
            CouponRedemptionRepository redemptions,
            CouponGrantRepository grants,
            AppUserRepository users,
            OrderRepository orders
    ) {
        this.coupons = coupons;
        this.redemptions = redemptions;
        this.grants = grants;
        this.users = users;
        this.orders = orders;
    }

    @Transactional(readOnly = true)
    public List<CouponDto> listForAdmin() {
        return coupons.findAllByOrderByCreatedAtDesc().stream()
                .map(entity -> toDto(entity, entity.getUserId()))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CouponDto> listForUser(UUID userId) {
        LinkedHashSet<UUID> ids = new LinkedHashSet<>();
        grants.findAllByUserId(userId).forEach(grant -> ids.add(grant.getCouponId()));
        coupons.findAllByUserIdOrderByCreatedAtDesc(userId).forEach(entity -> ids.add(entity.getId()));
        return coupons.findAllById(ids).stream()
                .sorted(Comparator.comparing(CouponEntity::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .map(entity -> toDto(entity, userId))
                .toList();
    }

    @Transactional(readOnly = true)
    public CouponMemberDetail memberDetail(UUID userId) {
        AppUser user = users.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "회원을 찾을 수 없습니다."));
        List<CouponUseDto> uses = redemptions.findAllByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::toUse)
                .toList();
        return new CouponMemberDetail(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole().name(),
                user.getCreatedAt(),
                listForUser(userId),
                uses
        );
    }

    @Transactional
    public void revoke(UUID couponId, UUID userId) {
        CouponEntity coupon = coupons.findById(couponId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "쿠폰을 찾을 수 없습니다."));
        if (users.findById(userId).isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "회원을 찾을 수 없습니다.");
        }
        if (redemptions.existsByCouponIdAndUserIdAndReleasedFalse(couponId, userId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "이미 주문에 쓴 쿠폰은 지울 수 없습니다. 사용 내역은 남습니다.");
        }
        boolean held = grants.existsByCouponIdAndUserId(couponId, userId) || userId.equals(coupon.getUserId());
        if (!held) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "이 회원이 가진 쿠폰이 아닙니다.");
        }
        grants.deleteByCouponIdAndUserId(couponId, userId);
        if (userId.equals(coupon.getUserId())) {
            coupon.setUserId(null);
            coupons.save(coupon);
        }
    }

    @Transactional(readOnly = true)
    public List<CouponMemberDto> searchMembers(String query, Integer months, String role, String sort, UUID couponId) {
        UserRole parsedRole = parseRole(role);
        Instant since = months == null || months <= 0
                ? null
                : LocalDate.now(SEOUL).minusMonths(months).atStartOfDay(SEOUL).toInstant();
        String needle = query == null || query.isBlank() ? null : query.trim().toLowerCase(Locale.ROOT);
        boolean oldest = "oldest".equalsIgnoreCase(sort);
        Comparator<Instant> byTime = oldest ? Comparator.naturalOrder() : Comparator.reverseOrder();
        Comparator<AppUser> order = Comparator.comparing(AppUser::getCreatedAt, Comparator.nullsLast(byTime));
        java.util.Set<UUID> grantedIds = grantedUserIds(couponId);
        return users.findAll().stream()
                .filter(user -> user.getWithdrawnAt() == null)
                .filter(user -> parsedRole == null || user.getRole() == parsedRole)
                .filter(user -> since == null || (user.getCreatedAt() != null && !user.getCreatedAt().isBefore(since)))
                .filter(user -> needle == null || matches(user, needle))
                .sorted(order)
                .map(user -> new CouponMemberDto(
                        user.getId(),
                        user.getName(),
                        user.getEmail(),
                        user.getRole().name(),
                        user.getCreatedAt(),
                        grantedIds.contains(user.getId())
                ))
                .toList();
    }

    @Transactional
    public java.util.Map<String, Integer> grant(UUID couponId, List<UUID> userIds) {
        CouponEntity coupon = coupons.findById(couponId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "쿠폰을 찾을 수 없습니다."));
        int granted = 0;
        int already = 0;
        int skipped = 0;
        for (UUID userId : new LinkedHashSet<>(userIds)) {
            if (userId == null) {
                skipped++;
                continue;
            }
            AppUser user = users.findById(userId).orElse(null);
            if (user == null || user.getWithdrawnAt() != null) {
                skipped++;
                continue;
            }
            if (holds(coupon.getId(), userId) || userId.equals(coupon.getUserId())) {
                already++;
                continue;
            }
            grants.save(new CouponGrantEntity(coupon.getId(), userId));
            granted++;
        }
        return java.util.Map.of("granted", granted, "already", already, "skipped", skipped);
    }

    @Transactional
    public CouponDto create(AdminCouponRequest request) {
        String code = normalize(request.code());
        if (code == null || code.length() < 3 || code.length() > 32 || !code.matches("[A-Z0-9-]+")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "쿠폰 코드는 3~32자의 영문, 숫자, 하이픈만 사용할 수 있습니다.");
        }
        if (coupons.existsByCode(code)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "이미 있는 쿠폰 코드입니다.");
        }
        if (request.discountType() == CouponDiscountType.PERCENT && request.discountValue() >= 100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "정률 할인은 결제 금액이 남도록 100% 미만이어야 합니다.");
        }
        String name = request.name().trim();
        if (name.isEmpty() || name.length() > 80) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "쿠폰 이름을 80자 이내로 입력해 주세요.");
        }
        CouponEntity entity = new CouponEntity(code, name, request.discountType(), request.discountValue());
        entity.setMinOrderAmount(request.minOrderAmount() == null ? 0 : Math.max(0, request.minOrderAmount()));
        entity.setExpiresAt(parseExpiry(request.expiresAt()));
        if (request.maxUses() != null) {
            if (request.maxUses() < 1) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "최대 사용 횟수는 1 이상이어야 합니다.");
            }
            entity.setMaxUses(request.maxUses());
        }
        entity.setActive(request.active() == null || request.active());
        CouponEntity saved = coupons.save(entity);
        UUID holder = resolveHolder(request.email());
        if (holder != null) {
            grants.save(new CouponGrantEntity(saved.getId(), holder));
        }
        return toDto(saved, holder);
    }

    @Transactional
    public CouponDto update(UUID id, AdminCouponRequest request) {
        CouponEntity entity = coupons.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "쿠폰을 찾을 수 없습니다."));
        if (request.name() != null && !request.name().isBlank()) {
            entity.setName(request.name().trim());
        }
        if (request.active() != null) {
            entity.setActive(request.active());
        }
        if (request.expiresAt() != null) {
            entity.setExpiresAt(request.expiresAt().isBlank() ? null : parseExpiry(request.expiresAt()));
        }
        return toDto(coupons.save(entity), entity.getUserId());
    }

    @Transactional
    public boolean delete(UUID id) {
        CouponEntity entity = coupons.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "쿠폰을 찾을 수 없습니다."));
        if (entity.getUsedCount() > 0) {
            entity.setActive(false);
            coupons.save(entity);
            return false;
        }
        grants.deleteAllByCouponId(entity.getId());
        coupons.delete(entity);
        return true;
    }

    @Transactional(readOnly = true)
    public CouponPreviewResponse preview(String rawCode, UUID userId, long subtotal) {
        CouponEntity coupon = coupons.findByCode(requireCode(rawCode))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "쿠폰을 찾을 수 없습니다."));
        long discount = quote(coupon, userId, subtotal);
        return new CouponPreviewResponse(coupon.getCode(), coupon.getName(), discount, subtotal - discount);
    }

    @Transactional
    public void attach(OrderEntity order, UUID userId, String rawCode, long subtotal) {
        String code = normalize(rawCode);
        if (code == null) {
            return;
        }
        CouponEntity coupon = coupons.lockByCode(code)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "쿠폰을 찾을 수 없습니다."));
        long discount = quote(coupon, userId, subtotal);
        order.setCouponId(coupon.getId());
        order.setCouponCode(coupon.getCode());
        order.setDiscountAmount(discount);
        order.setTotalAmount(subtotal - discount);
        coupon.setUsedCount(coupon.getUsedCount() + 1);
        coupons.save(coupon);
        redemptions.save(new CouponRedemptionEntity(coupon.getId(), userId, order.getId(), discount));
    }

    @Transactional
    public void release(OrderEntity order) {
        if (order == null || order.getId() == null || order.getCouponId() == null) {
            return;
        }
        CouponRedemptionEntity redemption = redemptions.findByOrderId(order.getId()).orElse(null);
        if (redemption == null || redemption.isReleased()) {
            return;
        }
        redemption.setReleased(true);
        redemptions.save(redemption);
        coupons.lockById(redemption.getCouponId()).ifPresent(coupon -> {
            coupon.setUsedCount(Math.max(0, coupon.getUsedCount() - 1));
            coupons.save(coupon);
        });
    }

    private long quote(CouponEntity coupon, UUID userId, long subtotal) {
        if (!coupon.isActive()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "사용할 수 없는 쿠폰입니다.");
        }
        if (coupon.getExpiresAt() != null && Instant.now().isAfter(coupon.getExpiresAt())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "만료된 쿠폰입니다.");
        }
        if (userId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "쿠폰은 로그인한 뒤 사용할 수 있습니다.");
        }
        if (restricted(coupon) && !holds(coupon.getId(), userId) && !userId.equals(coupon.getUserId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "이 회원에게 부여된 쿠폰이 아닙니다.");
        }
        if (subtotal < coupon.getMinOrderAmount()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "최소 주문 금액을 넘어야 사용할 수 있습니다.");
        }
        if (coupon.getMaxUses() != null && coupon.getUsedCount() >= coupon.getMaxUses()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "사용이 끝난 쿠폰입니다.");
        }
        if (userId != null && redemptions.existsByCouponIdAndUserIdAndReleasedFalse(coupon.getId(), userId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "이미 사용한 쿠폰입니다.");
        }
        return CouponDiscount.amount(coupon.getDiscountType(), coupon.getDiscountValue(), subtotal);
    }

    private CouponUseDto toUse(CouponRedemptionEntity redemption) {
        CouponEntity coupon = coupons.findById(redemption.getCouponId()).orElse(null);
        String ref = orders.findById(redemption.getOrderId()).map(OrderEntity::getRef).orElse(null);
        return new CouponUseDto(
                redemption.getCouponId(),
                coupon == null ? "" : coupon.getCode(),
                coupon == null ? "삭제된 쿠폰" : coupon.getName(),
                redemption.getDiscountAmount(),
                redemption.getOrderId(),
                ref,
                redemption.getCreatedAt(),
                redemption.isReleased()
        );
    }

    private CouponDto toDto(CouponEntity entity, UUID userId) {
        return CouponDto.of(entity, emailOf(entity.getUserId()), available(entity, userId), holderCount(entity));
    }

    private int holderCount(CouponEntity entity) {
        int count = (int) grants.countByCouponId(entity.getId());
        if (entity.getUserId() != null && !grants.existsByCouponIdAndUserId(entity.getId(), entity.getUserId())) {
            count++;
        }
        return count;
    }

    private boolean restricted(CouponEntity coupon) {
        return coupon.getUserId() != null || grants.existsByCouponId(coupon.getId());
    }

    private java.util.Set<UUID> grantedUserIds(UUID couponId) {
        if (couponId == null) return java.util.Set.of();
        java.util.Set<UUID> ids = new java.util.HashSet<>();
        grants.findAllByCouponId(couponId).forEach(grant -> ids.add(grant.getUserId()));
        coupons.findById(couponId).map(CouponEntity::getUserId).ifPresent(ids::add);
        ids.remove(null);
        return ids;
    }

    private boolean holds(UUID couponId, UUID userId) {
        if (couponId == null || userId == null) return false;
        if (grants.existsByCouponIdAndUserId(couponId, userId)) return true;
        return coupons.findById(couponId).map(coupon -> userId.equals(coupon.getUserId())).orElse(false);
    }

    private static boolean matches(AppUser user, String needle) {
        String name = user.getName() == null ? "" : user.getName().toLowerCase(Locale.ROOT);
        String email = user.getEmail() == null ? "" : user.getEmail().toLowerCase(Locale.ROOT);
        return name.contains(needle) || email.contains(needle);
    }

    private static UserRole parseRole(String role) {
        if (role == null || role.isBlank() || "ALL".equalsIgnoreCase(role)) return null;
        try {
            return UserRole.valueOf(role.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "잘못된 회원 역할입니다.");
        }
    }

    private boolean available(CouponEntity coupon, UUID userId) {
        if (!coupon.isActive()) return false;
        if (coupon.getExpiresAt() != null && Instant.now().isAfter(coupon.getExpiresAt())) return false;
        if (coupon.getMaxUses() != null && coupon.getUsedCount() >= coupon.getMaxUses()) return false;
        return userId == null || !redemptions.existsByCouponIdAndUserIdAndReleasedFalse(coupon.getId(), userId);
    }

    private UUID resolveHolder(String email) {
        if (email == null || email.isBlank()) {
            return null;
        }
        AppUser user = users.findByEmailIgnoreCase(email.trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "회원을 찾을 수 없습니다."));
        return user.getId();
    }

    private String emailOf(UUID userId) {
        if (userId == null) return null;
        return users.findById(userId).map(AppUser::getEmail).orElse(null);
    }

    private static String requireCode(String raw) {
        String code = normalize(raw);
        if (code == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "쿠폰 코드를 입력해 주세요.");
        }
        return code;
    }

    static String normalize(String raw) {
        if (raw == null) return null;
        String code = raw.trim().toUpperCase(Locale.ROOT);
        return code.isEmpty() ? null : code;
    }

    private static Instant parseExpiry(String raw) {
        if (raw == null || raw.isBlank()) return null;
        String trimmed = raw.trim();
        if (trimmed.length() == 10) {
            return LocalDate.parse(trimmed).plusDays(1).atStartOfDay(SEOUL).toInstant().minusSeconds(1);
        }
        return Instant.parse(trimmed);
    }
}
