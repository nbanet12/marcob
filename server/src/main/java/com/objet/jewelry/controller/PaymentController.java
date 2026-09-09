package com.objet.jewelry.controller;

import com.objet.jewelry.auth.AuthUserPrincipal;
import com.objet.jewelry.config.TossProperties;
import com.objet.jewelry.order.OrderDto;
import com.objet.jewelry.payment.ConfirmPaymentRequest;
import com.objet.jewelry.payment.FailPaymentRequest;
import com.objet.jewelry.payment.PaymentConfigResponse;
import com.objet.jewelry.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final TossProperties tossProperties;
    private final OrderService orderService;

    public PaymentController(TossProperties tossProperties, OrderService orderService) {
        this.tossProperties = tossProperties;
        this.orderService = orderService;
    }

    @GetMapping("/config")
    public PaymentConfigResponse config(@AuthenticationPrincipal AuthUserPrincipal principal) {
        if (!tossProperties.isConfigured()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "토스 결제 키가 설정되지 않았습니다.");
        }
        String customerKey = principal.id().toString().replace("-", "");
        return new PaymentConfigResponse(tossProperties.clientKey().trim(), customerKey);
    }

    @PostMapping("/confirm")
    public OrderDto confirm(
            @AuthenticationPrincipal AuthUserPrincipal principal,
            @Valid @RequestBody ConfirmPaymentRequest request
    ) {
        return orderService.confirmPayment(principal.id(), request);
    }

    @PostMapping("/fail")
    public OrderDto fail(
            @AuthenticationPrincipal AuthUserPrincipal principal,
            @Valid @RequestBody FailPaymentRequest request
    ) {
        return orderService.failUnpaidOrder(principal.id(), request);
    }
}
