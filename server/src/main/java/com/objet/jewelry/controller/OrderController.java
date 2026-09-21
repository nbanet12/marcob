package com.objet.jewelry.controller;

import com.objet.jewelry.auth.AuthUserPrincipal;
import com.objet.jewelry.order.CreateOrderRequest;
import com.objet.jewelry.order.OrderDto;
import com.objet.jewelry.service.OrderService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;
    private final com.objet.jewelry.order.PurchaseAdmissionQueue purchaseQueue;

    public OrderController(OrderService orderService, com.objet.jewelry.order.PurchaseAdmissionQueue purchaseQueue) {
        this.purchaseQueue = purchaseQueue;
        this.orderService = orderService;
    }

    @PostMapping
    public OrderDto create(@AuthenticationPrincipal AuthUserPrincipal principal, @Valid @RequestBody CreateOrderRequest request) {
        return purchaseQueue.execute(() -> orderService.createOrder(principal.id(), request));
    }

    @PostMapping("/quote")
    public List<com.objet.jewelry.order.OrderQuoteItem> quote(@Valid @RequestBody com.objet.jewelry.order.OrderQuoteRequest request) {
        return orderService.quote(request);
    }

    @GetMapping
    public List<OrderDto> list(@AuthenticationPrincipal AuthUserPrincipal principal) {
        return orderService.listOrdersForUser(principal.id());
    }

    @GetMapping("/{id}")
    public OrderDto get(@AuthenticationPrincipal AuthUserPrincipal principal, @PathVariable UUID id) {
        boolean isAdmin = principal.user().role() == com.objet.jewelry.auth.UserRole.ADMIN;
        return orderService.getOrderForUser(id, principal.id(), isAdmin);
    }

    @PostMapping("/{id}/cancel")
    public OrderDto cancel(
            @AuthenticationPrincipal AuthUserPrincipal principal,
            @PathVariable UUID id,
            @RequestBody(required = false) java.util.Map<String, String> body
    ) {
        String reason = body == null ? null : body.get("reason");
        return orderService.cancelForUser(principal.id(), id, reason);
    }
}
