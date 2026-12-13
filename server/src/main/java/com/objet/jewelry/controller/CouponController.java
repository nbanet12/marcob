package com.objet.jewelry.controller;

import com.objet.jewelry.auth.AuthUserPrincipal;
import com.objet.jewelry.coupon.CouponDto;
import com.objet.jewelry.coupon.CouponPreviewRequest;
import com.objet.jewelry.coupon.CouponPreviewResponse;
import com.objet.jewelry.service.CouponService;
import com.objet.jewelry.shop.ShopActorResolver;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/coupons")
public class CouponController {

    private final CouponService couponService;
    private final ShopActorResolver shopActors;

    public CouponController(CouponService couponService, ShopActorResolver shopActors) {
        this.couponService = couponService;
        this.shopActors = shopActors;
    }

    @GetMapping
    public List<CouponDto> mine(@AuthenticationPrincipal AuthUserPrincipal principal) {
        return couponService.listForUser(principal.id());
    }

    @PostMapping("/preview")
    public CouponPreviewResponse preview(
            HttpServletRequest request,
            HttpServletResponse response,
            @Valid @RequestBody CouponPreviewRequest body
    ) {
        var actor = shopActors.resolve(request, response);
        return couponService.preview(body.code(), actor.isMember() ? actor.userId() : null, body.amount());
    }
}
