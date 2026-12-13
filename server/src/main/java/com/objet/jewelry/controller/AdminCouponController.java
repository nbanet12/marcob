package com.objet.jewelry.controller;

import com.objet.jewelry.coupon.AdminCouponRequest;
import com.objet.jewelry.coupon.CouponDto;
import com.objet.jewelry.coupon.CouponGrantRequest;
import com.objet.jewelry.coupon.CouponMemberDetail;
import com.objet.jewelry.coupon.CouponMemberDto;
import com.objet.jewelry.service.CouponService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/coupons")
@PreAuthorize("hasRole('ADMIN')")
public class AdminCouponController {

    private final CouponService couponService;

    public AdminCouponController(CouponService couponService) {
        this.couponService = couponService;
    }

    @GetMapping
    public List<CouponDto> list() {
        return couponService.listForAdmin();
    }

    @GetMapping("/members")
    public List<CouponMemberDto> members(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Integer months,
            @RequestParam(required = false) String role,
            @RequestParam(defaultValue = "newest") String sort,
            @RequestParam(required = false) UUID couponId
    ) {
        return couponService.searchMembers(q, months, role, sort, couponId);
    }

    @GetMapping("/members/{userId}")
    public CouponMemberDetail member(@PathVariable UUID userId) {
        return couponService.memberDetail(userId);
    }

    @PostMapping("/{id}/grants")
    public Map<String, Integer> grant(@PathVariable UUID id, @Valid @RequestBody CouponGrantRequest request) {
        return couponService.grant(id, request.userIds());
    }

    @DeleteMapping("/{id}/grants/{userId}")
    public void revoke(@PathVariable UUID id, @PathVariable UUID userId) {
        couponService.revoke(id, userId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CouponDto create(@Valid @RequestBody AdminCouponRequest request) {
        return couponService.create(request);
    }

    @PatchMapping("/{id}")
    public CouponDto update(@PathVariable UUID id, @RequestBody AdminCouponRequest request) {
        return couponService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public Map<String, Boolean> delete(@PathVariable UUID id) {
        boolean removed = couponService.delete(id);
        return Map.of("deleted", removed, "deactivated", !removed);
    }
}
