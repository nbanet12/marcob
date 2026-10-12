package com.objet.jewelry.controller;

import com.objet.jewelry.auth.AuthUserPrincipal;
import com.objet.jewelry.order.CreateOrderRequest;
import com.objet.jewelry.order.OrderDto;
import com.objet.jewelry.service.OrderService;
import com.objet.jewelry.shop.OrderLookupLimiter;
import com.objet.jewelry.shop.ShopActor;
import com.objet.jewelry.shop.ShopActorResolver;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;
    private final com.objet.jewelry.order.PurchaseAdmissionQueue purchaseQueue;
    private final ShopActorResolver shopActors;
    private final OrderLookupLimiter lookupLimiter;

    public OrderController(
            OrderService orderService,
            com.objet.jewelry.order.PurchaseAdmissionQueue purchaseQueue,
            ShopActorResolver shopActors,
            OrderLookupLimiter lookupLimiter
    ) {
        this.purchaseQueue = purchaseQueue;
        this.orderService = orderService;
        this.shopActors = shopActors;
        this.lookupLimiter = lookupLimiter;
    }

    @PostMapping
    public OrderDto create(HttpServletRequest request, HttpServletResponse response, @Valid @RequestBody CreateOrderRequest body) {
        ShopActor actor = shopActors.resolve(request, response);
        return purchaseQueue.execute(() -> orderService.createOrder(actor, body));
    }

    @PostMapping("/quote")
    public List<com.objet.jewelry.order.OrderQuoteItem> quote(@Valid @RequestBody com.objet.jewelry.order.OrderQuoteRequest request) {
        return orderService.quote(request);
    }

    @GetMapping
    public List<OrderDto> list(@AuthenticationPrincipal AuthUserPrincipal principal) {
        return orderService.listOrdersForUser(principal.id());
    }

    @GetMapping("/lookup")
    public OrderDto lookup(HttpServletRequest request, @RequestParam String ref) {
        lookupLimiter.check(clientIp(request));
        return orderService.lookupByRef(ref);
    }

    @PostMapping("/lookup")
    public List<OrderDto> lookupByContact(
            HttpServletRequest request,
            @RequestBody com.objet.jewelry.order.OrderLookupRequest body
    ) {
        lookupLimiter.check(clientIp(request));
        return orderService.lookup(body);
    }

    @GetMapping("/{id}")
    public OrderDto get(
            @AuthenticationPrincipal AuthUserPrincipal principal,
            HttpServletRequest request,
            HttpServletResponse response,
            @PathVariable UUID id
    ) {
        boolean isAdmin = principal != null && principal.user().role() == com.objet.jewelry.auth.UserRole.ADMIN;
        return orderService.getOrderForActor(id, shopActors.resolve(request, response), isAdmin);
    }

    @PostMapping("/{id}/cancel")
    public OrderDto cancel(
            HttpServletRequest request,
            HttpServletResponse response,
            @PathVariable UUID id,
            @RequestBody(required = false) java.util.Map<String, String> body
    ) {
        String reason = body == null ? null : body.get("reason");
        String ref = body == null ? null : body.get("ref");
        return orderService.cancelForActor(shopActors.resolve(request, response), id, reason, ref);
    }

    private static String clientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
