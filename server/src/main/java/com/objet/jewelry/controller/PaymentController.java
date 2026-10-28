package com.objet.jewelry.controller;

import com.objet.jewelry.config.TossProperties;
import com.objet.jewelry.order.OrderDto;
import com.objet.jewelry.service.OrderService;
import com.objet.jewelry.shop.ShopActorResolver;
import com.objet.jewelry.payment.ConfirmPaymentRequest;
import com.objet.jewelry.payment.FailPaymentRequest;
import com.objet.jewelry.payment.PaymentConfigResponse;
import com.objet.jewelry.payment.TossWebhookPayload;
import com.fasterxml.jackson.databind.JsonNode;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private static final Logger log = LoggerFactory.getLogger(PaymentController.class);

    private final TossProperties tossProperties;
    private final OrderService orderService;
    private final ShopActorResolver shopActors;

    public PaymentController(TossProperties tossProperties, OrderService orderService, ShopActorResolver shopActors) {
        this.tossProperties = tossProperties;
        this.orderService = orderService;
        this.shopActors = shopActors;
    }

    @GetMapping("/config")
    public PaymentConfigResponse config(HttpServletRequest request, HttpServletResponse response) {
        if (!tossProperties.isConfigured()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "토스 결제 키가 설정되지 않았습니다.");
        }
        return new PaymentConfigResponse(tossProperties.clientKey().trim(), shopActors.resolve(request, response).tossCustomerKey());
    }

    @PostMapping("/confirm")
    public OrderDto confirm(
            HttpServletRequest request,
            HttpServletResponse response,
            @Valid @RequestBody ConfirmPaymentRequest body
    ) {
        return orderService.confirmPayment(shopActors.resolve(request, response), body);
    }

    @PostMapping("/fail")
    public OrderDto fail(
            HttpServletRequest request,
            HttpServletResponse response,
            @Valid @RequestBody FailPaymentRequest body
    ) {
        return orderService.failUnpaidOrder(shopActors.resolve(request, response), body);
    }

    @PostMapping("/webhook")
    public ResponseEntity<Void> webhook(@RequestBody JsonNode body) {
        String eventType = TossWebhookPayload.eventType(body);
        String paymentKey = TossWebhookPayload.paymentKey(body);
        String orderId = TossWebhookPayload.orderId(body);
        String status = TossWebhookPayload.status(body);
        log.info("toss webhook event={} orderId={} status={}", eventType, orderId, status);

        if (isPaymentFailure(eventType, status)) {
            if (orderId != null) {
                orderService.releaseUnpaidByRef(orderId, status != null ? status : eventType);
            }
            return ResponseEntity.ok().build();
        }
        if (paymentKey == null || orderId == null) {
            log.warn("toss webhook missing paymentKey or orderId event={}", eventType);
            return ResponseEntity.ok().build();
        }
        try {
            orderService.confirmFromWebhook(paymentKey, orderId);
        } catch (ResponseStatusException ex) {
            if (ex.getStatusCode() == HttpStatus.NOT_FOUND) {
                log.warn("toss webhook unknown order {}", orderId);
                return ResponseEntity.ok().build();
            }
            log.warn("toss webhook rejected orderId={} status={} reason={}",
                    orderId, ex.getStatusCode().value(), ex.getReason());
            throw ex;
        } catch (Exception ex) {
            log.error("toss webhook failed orderId={}", orderId, ex);
            throw ex;
        }
        return ResponseEntity.ok().build();
    }

    private static boolean isPaymentFailure(String eventType, String status) {
        String event = eventType == null ? "" : eventType.toUpperCase(java.util.Locale.ROOT);
        String pay = status == null ? "" : status.toUpperCase(java.util.Locale.ROOT);
        if (event.contains("CANCEL") || event.contains("FAIL") || event.contains("ABORT") || event.contains("EXPIRE")) {
            return true;
        }
        return "CANCELED".equals(pay) || "ABORTED".equals(pay) || "EXPIRED".equals(pay);
    }
}
