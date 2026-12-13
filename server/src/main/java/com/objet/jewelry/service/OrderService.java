package com.objet.jewelry.service;

import com.objet.jewelry.auth.AppUser;
import com.objet.jewelry.auth.AppUserRepository;
import com.objet.jewelry.cart.CartItemEntity;
import com.objet.jewelry.cart.CartRepository;
import com.objet.jewelry.catalog.ProductEntity;
import com.objet.jewelry.catalog.ProductOptions;
import com.objet.jewelry.catalog.ProductPurchaseRules;
import com.objet.jewelry.catalog.ProductRepository;
import com.objet.jewelry.notification.NotificationService;
import com.objet.jewelry.order.AdminOrderUpdateRequest;
import com.objet.jewelry.order.CreateOrderRequest;
import com.objet.jewelry.order.EngravingRules;
import com.objet.jewelry.order.OrderDto;
import com.objet.jewelry.order.OrderEntity;
import com.objet.jewelry.order.OrderLookupKeys;
import com.objet.jewelry.order.OrderLookupRequest;
import com.objet.jewelry.order.OrderItemEntity;
import com.objet.jewelry.order.OrderItemRequest;
import com.objet.jewelry.order.OrderRepository;
import com.objet.jewelry.order.OrderStatus;
import com.objet.jewelry.order.PaymentStatus;
import com.objet.jewelry.payment.ConfirmPaymentRequest;
import com.objet.jewelry.payment.FailPaymentRequest;
import com.objet.jewelry.payment.TossConfirmResponse;
import com.objet.jewelry.payment.TossPaymentsClient;
import com.objet.jewelry.shop.ShopActor;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class OrderService {

    private static final Logger log = LoggerFactory.getLogger(OrderService.class);

    private static final List<OrderStatus> FORWARD_FLOW = List.of(
            OrderStatus.PLACED, OrderStatus.ACCEPTED, OrderStatus.IN_PRODUCTION,
            OrderStatus.SHIPPING, OrderStatus.DELIVERED
    );
    private static final SecureRandom RANDOM = new SecureRandom();

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final CartRepository cartRepository;
    private final CartService cartService;
    private final AppUserRepository appUserRepository;
    private final NotificationService notificationService;
    private final TossPaymentsClient tossPaymentsClient;
    private final CouponService couponService;

    public OrderService(
            OrderRepository orderRepository,
            ProductRepository productRepository,
            CartRepository cartRepository,
            CartService cartService,
            AppUserRepository appUserRepository,
            NotificationService notificationService,
            TossPaymentsClient tossPaymentsClient,
            CouponService couponService
    ) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.cartRepository = cartRepository;
        this.cartService = cartService;
        this.appUserRepository = appUserRepository;
        this.notificationService = notificationService;
        this.tossPaymentsClient = tossPaymentsClient;
        this.couponService = couponService;
    }

    private record ResolvedLine(ProductEntity product, String sizeLabel, String material, String gemstone, int quantity, String engraving) {
    }

    @Transactional(readOnly = true)
    public List<com.objet.jewelry.order.OrderQuoteItem> quote(com.objet.jewelry.order.OrderQuoteRequest request) {
        return request.items().stream().map(item -> {
            ProductEntity product = productRepository.findByIdx(item.productIdx())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "상품을 찾을 수 없습니다."));
            ProductPurchaseRules.requirePurchasable(product);
            ProductOptions.Selection selected = ProductOptions.resolve(product, item.size(), item.material(), item.gemstone());
            ProductPurchaseRules.requireStock(product, selected.size(), item.quantity());
            return new com.objet.jewelry.order.OrderQuoteItem(product.getIdx(), product.getName(), selected.size(),
                    selected.material(), selected.gemstone(), EngravingRules.forProduct(product.isEngravingEnabled(), item.engraving()), item.quantity(),
                    selected.unitPrice(), Math.multiplyExact(selected.unitPrice(), item.quantity()));
        }).toList();
    }

    @Transactional
    public OrderDto createOrder(UUID userId, CreateOrderRequest request) {
        return createOrder(ShopActor.member(userId, null), request);
    }

    @Transactional
    public OrderDto createOrder(ShopActor actor, CreateOrderRequest request) {
        cartService.mergeGuestCart(actor);
        if (actor.isMember()) {
            appUserRepository.lockForPurchase(actor.userId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "회원을 찾을 수 없습니다."));
            cancelUnpaidPending(actor.userId());
        } else {
            requireGuestEmail(request.customerEmail());
            cancelUnpaidPendingGuest(actor.guestKey());
        }

        List<ResolvedLine> lines = new ArrayList<>();

        if (request.isFromCart()) {
            List<CartItemEntity> cartItems = cartService.listItems(actor);
            if (cartItems.isEmpty()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "장바구니가 비어 있습니다.");
            }
            for (CartItemEntity cartItem : cartItems.stream().sorted(java.util.Comparator.comparing(CartItemEntity::getProductId)).toList()) {
                ProductEntity product = productRepository.lockById(cartItem.getProductId())
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "상품을 찾을 수 없습니다."));
                lines.add(new ResolvedLine(product, cartItem.getSizeLabel(), cartItem.getMaterialLabel(), cartItem.getGemstoneLabel(), cartItem.getQuantity(), EngravingRules.forProduct(product.isEngravingEnabled(), cartItem.getEngraving())));
            }
        } else {
            if (request.items() == null || request.items().isEmpty()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "주문 항목이 없습니다.");
            }
            for (OrderItemRequest item : request.items().stream().sorted(java.util.Comparator.comparing(OrderItemRequest::productIdx)).toList()) {
                ProductEntity product = productRepository.lockByIdx(item.productIdx())
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "상품을 찾을 수 없습니다: " + item.productIdx()));
                lines.add(new ResolvedLine(product, item.size(), item.material(), item.gemstone(), item.quantity(), EngravingRules.forProduct(product.isEngravingEnabled(), item.engraving())));
            }
        }

        OrderEntity order = OrderEntity.create(
                generateRef(),
                actor.userId(),
                actor.isMember() ? null : actor.guestKey()
        );
        String customerName = blankToNull(request.customerName());
        order.setCustomerName(customerName != null ? customerName : request.shippingName());
        order.setCustomerEmail(blankToNull(request.customerEmail()));
        order.setCustomerPhone(blankToNull(request.customerPhone()));
        order.setShippingName(request.shippingName());
        order.setShippingPhone(request.shippingPhone());
        order.setShippingAddress(request.shippingAddress());
        order.setShippingMemo(blankToNull(request.shippingMemo()));
        order.setNote(blankToNull(request.note()));
        order.setFromCart(request.isFromCart());
        order.setPaymentStatus(PaymentStatus.PENDING);

        if (actor.isMember()) {
            persistShippingProfile(actor.userId(), request);
        }

        long total = 0;
        for (ResolvedLine line : lines) {
            ProductPurchaseRules.requirePurchasable(line.product());
            ProductOptions.Selection selected = ProductOptions.resolve(line.product(), line.sizeLabel(), line.material(), line.gemstone());
            decrementStock(line.product(), selected.size(), line.quantity());
            productRepository.save(line.product());
            long unitPrice = selected.unitPrice();
            OrderItemEntity orderItem = new OrderItemEntity(
                    line.product().getId(),
                    line.product().getIdx(),
                    line.product().getName(),
                    line.product().getRef(),
                    selected.size(),
                    line.engraving(),
                    unitPrice,
                    line.quantity()
            );
            orderItem.setSelection(selected);
            order.addItem(orderItem);
            total = Math.addExact(total, Math.multiplyExact(unitPrice, line.quantity()));
        }
        order.setTotalAmount(total);
        orderRepository.save(order);
        if (request.couponCode() != null && !request.couponCode().isBlank()) {
            couponService.attach(order, actor.isMember() ? actor.userId() : null, request.couponCode(), total);
            orderRepository.save(order);
        }
        return OrderDto.from(order);
    }

    @Transactional
    public OrderDto confirmPayment(UUID userId, ConfirmPaymentRequest request) {
        return confirmPayment(ShopActor.member(userId, null), request);
    }

    @Transactional
    public OrderDto confirmPayment(ShopActor actor, ConfirmPaymentRequest request) {
        OrderEntity order = orderRepository.lockByRef(request.orderId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "주문을 찾을 수 없습니다."));
        requireOwned(order, actor);
        if (order.getPaymentStatus() == PaymentStatus.PAID) {
            return OrderDto.from(order);
        }
        if (order.getPaymentStatus() != PaymentStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "결제할 수 없는 주문입니다.");
        }
        if (request.amount() != null && request.amount() != order.getTotalAmount()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "결제 금액이 주문 금액과 다릅니다.");
        }
        TossConfirmResponse toss = tossPaymentsClient.confirm(
                request.paymentKey(),
                order.getRef(),
                order.getTotalAmount()
        );
        return settlePaid(order, toss, request.paymentKey());
    }

    @Transactional
    public OrderDto confirmFromWebhook(String paymentKey, String orderId) {
        OrderEntity order = orderRepository.lockByRef(orderId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "주문을 찾을 수 없습니다."));
        if (order.getPaymentStatus() == PaymentStatus.PAID) {
            return OrderDto.from(order);
        }
        if (order.getPaymentStatus() != PaymentStatus.PENDING) return OrderDto.from(order);
        TossConfirmResponse fetched = tossPaymentsClient.getPayment(paymentKey);
        if (fetched.orderId() != null && !fetched.orderId().equals(order.getRef())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "주문번호가 결제 정보와 다릅니다.");
        }
        if (isDone(fetched.status())) {
            return settlePaid(order, fetched, paymentKey);
        }
        if (isConfirmable(fetched.status())) {
            TossConfirmResponse confirmed = tossPaymentsClient.confirm(
                    paymentKey,
                    order.getRef(),
                    order.getTotalAmount()
            );
            return settlePaid(order, confirmed, paymentKey);
        }
        log.warn("toss webhook not settled orderId={} tossStatus={}", orderId, fetched.status());
        return OrderDto.from(order);
    }

    private OrderDto settlePaid(OrderEntity order, TossConfirmResponse toss, String fallbackPaymentKey) {
        if (order.getPaymentStatus() == PaymentStatus.PAID) {
            return OrderDto.from(order);
        }
        if (order.getPaymentStatus() != PaymentStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "결제할 수 없는 주문입니다.");
        }
        if (toss.totalAmount() != null && toss.totalAmount() != order.getTotalAmount()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "결제 금액이 주문 금액과 다릅니다.");
        }
        if (toss.status() != null && !isDone(toss.status())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "결제가 완료되지 않았습니다.");
        }

        order.setPaymentStatus(PaymentStatus.PAID);
        order.setPaymentKey(toss.paymentKey() != null ? toss.paymentKey() : fallbackPaymentKey);
        order.setPaymentMethod(toss.methodLabel());
        order.setPaidAt(Instant.now());
        order.touch();
        orderRepository.save(order);

        if (order.isFromCart()) {
            if (order.getUserId() != null) {
                cartRepository.deleteAllByUserId(order.getUserId());
            } else if (order.getGuestKey() != null) {
                cartRepository.deleteAllByGuestKey(order.getGuestKey());
            }
        }
        notificationService.notifyPaid(order);
        return OrderDto.from(order);
    }

    private static boolean isDone(String status) {
        return status != null && "DONE".equalsIgnoreCase(status);
    }

    private static boolean isConfirmable(String status) {
        if (status == null || status.isBlank()) {
            return true;
        }
        String normalized = status.trim().toUpperCase(Locale.ROOT);
        return "READY".equals(normalized) || "IN_PROGRESS".equals(normalized);
    }

    @Transactional
    public OrderDto failUnpaidOrder(UUID userId, FailPaymentRequest request) {
        return failUnpaidOrder(ShopActor.member(userId, null), request);
    }

    @Transactional
    public OrderDto failUnpaidOrder(ShopActor actor, FailPaymentRequest request) {
        OrderEntity order = orderRepository.lockByRef(request.orderId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "주문을 찾을 수 없습니다."));
        if (order.getPaymentStatus() == PaymentStatus.PAID) {
            return OrderDto.from(order);
        }
        if (owns(order, actor) || order.getPaymentStatus() == PaymentStatus.PENDING) {
            log.warn("payment failed orderId={} code={} message={}",
                    request.orderId(), request.code(), request.message());
            releasePendingStock(order, request.message());
        }
        return OrderDto.from(order);
    }

    @Transactional
    public void releaseUnpaidByRef(String orderId, String reason) {
        if (orderId == null || orderId.isBlank()) return;
        orderRepository.lockByRef(orderId).ifPresent(order -> releasePendingStock(order, reason));
    }

    private void releasePendingStock(OrderEntity order, String reason) {
        if (order.getPaymentStatus() != PaymentStatus.PENDING) return;
        restoreStock(order);
        couponService.release(order);
        order.setPaymentStatus(PaymentStatus.FAILED);
        order.setStatus(OrderStatus.CANCELLED);
        if (reason != null && !reason.isBlank() && (order.getNote() == null || order.getNote().isBlank())) {
            order.setNote("결제 실패: " + reason.trim());
        }
        order.touch();
        orderRepository.save(order);
    }

    private void cancelUnpaidPending(UUID userId) {
        cancelUnpaid(orderRepository.lockPendingForUser(userId, PaymentStatus.PENDING));
    }

    private void cancelUnpaidPendingGuest(String guestKey) {
        cancelUnpaid(orderRepository.lockPendingForGuest(guestKey, PaymentStatus.PENDING));
    }

    private void cancelUnpaid(List<OrderEntity> pending) {
        for (OrderEntity previous : pending) {
            restoreStock(previous);
            couponService.release(previous);
            previous.setPaymentStatus(PaymentStatus.CANCELED);
            previous.setStatus(OrderStatus.CANCELLED);
            previous.touch();
            orderRepository.save(previous);
        }
    }

    private void requireGuestEmail(String email) {
        String value = blankToNull(email);
        if (value == null || !value.contains("@") || value.length() < 5) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "주문 확인용 이메일을 입력해 주세요.");
        }
    }

    private void persistShippingProfile(UUID userId, CreateOrderRequest request) {
        boolean saveDefault = Boolean.TRUE.equals(request.saveAsDefaultAddress());
        String phone = blankToNull(request.customerPhone() != null ? request.customerPhone() : request.shippingPhone());
        AppUser user = appUserRepository.findById(userId).orElse(null);
        if (user == null) {
            return;
        }
        boolean changed = false;
        if (phone != null && (user.getPhone() == null || user.getPhone().isBlank() || saveDefault)) {
            user.setPhone(phone);
            changed = true;
        }
        if (saveDefault) {
            user.setDefaultZip(blankToNull(request.shippingZip()));
            user.setDefaultAddress(blankToNull(
                    request.shippingAddressLine() != null ? request.shippingAddressLine() : request.shippingAddress()
            ));
            user.setDefaultAddressDetail(blankToNull(request.shippingAddressDetail()));
            changed = true;
        }
        if (changed) {
            appUserRepository.save(user);
        }
    }

    private void requireRefundActor(OrderEntity order, ShopActor actor, String refProof) {
        if (owns(order, actor)) {
            return;
        }
        String proof = blankToNull(refProof);
        if (proof != null && proof.equals(order.getRef()) && order.getStatus() == OrderStatus.PLACED) {
            return;
        }
        throw new ResponseStatusException(HttpStatus.NOT_FOUND, "주문을 찾을 수 없습니다.");
    }

    private void requireOwned(OrderEntity order, ShopActor actor) {
        if (owns(order, actor)) {
            return;
        }
        throw new ResponseStatusException(HttpStatus.NOT_FOUND, "주문을 찾을 수 없습니다.");
    }

    private static boolean owns(OrderEntity order, ShopActor actor) {
        if (actor == null) {
            return false;
        }
        if (actor.isMember() && actor.userId().equals(order.getUserId())) {
            return true;
        }
        return order.getGuestKey() != null && order.getGuestKey().equals(actor.guestKey());
    }

    private String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value;
    }

    private void decrementStock(ProductEntity product, String sizeLabel, int quantity) {
        ProductPurchaseRules.requireStock(product, sizeLabel, quantity);
        ProductPurchaseRules.findSize(product, sizeLabel).filter(size -> !size.isUnlimited())
                .ifPresent(size -> size.setQuantity(size.getQuantity() - quantity));
    }

    private void restoreStock(OrderEntity order) {
        for (OrderItemEntity item : order.getItems().stream().sorted(java.util.Comparator.comparing(OrderItemEntity::getProductId)).toList()) {
            if (!item.isInventoryReserved()) continue;
            productRepository.lockById(item.getProductId()).ifPresent(product -> {
                ProductPurchaseRules.findSize(product, item.getSizeLabel()).filter(size -> !size.isUnlimited()).ifPresent(size ->
                        size.setQuantity(size.getQuantity() + item.getQuantity()));
                productRepository.save(product);
            });
            item.releaseInventoryReservation();
        }
    }

    private String generateRef() {
        for (int attempt = 0; attempt < 10; attempt++) {
            String candidate = "ORD" + Instant.now().toEpochMilli() + String.format("%04d", RANDOM.nextInt(10_000));
            if (!orderRepository.existsByRef(candidate)) {
                return candidate;
            }
        }
        return "ORD" + UUID.randomUUID().toString().replace("-", "").toUpperCase(Locale.ROOT).substring(0, 16);
    }

    @Transactional(readOnly = true)
    public List<OrderDto> listOrdersForUser(UUID userId) {
        return orderRepository.findAllByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(OrderDto::from)
                .toList();
    }

    private OrderEntity requireOrder(UUID id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "주문을 찾을 수 없습니다."));
    }

    private OrderEntity requireLockedOrder(UUID id) {
        return orderRepository.lockById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "주문을 찾을 수 없습니다."));
    }

    @Transactional(readOnly = true)
    public OrderDto getOrderForUser(UUID id, UUID userId, boolean isAdmin) {
        return getOrderForActor(id, ShopActor.member(userId, null), isAdmin);
    }

    @Transactional(readOnly = true)
    public OrderDto getOrderForActor(UUID id, ShopActor actor, boolean isAdmin) {
        OrderEntity order = requireOrder(id);
        if (!isAdmin) {
            requireOwned(order, actor);
        }
        return OrderDto.from(order);
    }

    @Transactional(readOnly = true)
    public OrderDto lookupByRef(String ref) {
        String value = blankToNull(ref);
        if (value == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "주문번호를 입력해 주세요.");
        }
        return OrderDto.from(orderRepository.findByRef(value)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "주문을 찾을 수 없습니다.")));
    }

    @Transactional(readOnly = true)
    public List<OrderDto> lookup(OrderLookupRequest request) {
        if (request != null && blankToNull(request.ref()) != null) {
            return List.of(lookupByRef(request.ref()));
        }
        String name = request == null ? null : request.name();
        String phone = request == null ? null : request.phone();
        if (OrderLookupKeys.nameKey(name).isEmpty() || OrderLookupKeys.phoneKey(phone).length() < 8) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "이름과 연락처를 입력해 주세요.");
        }
        List<OrderDto> found = orderRepository.findForLookupByName(OrderLookupKeys.nameKey(name)).stream()
                .filter(order -> OrderLookupKeys.phoneMatches(order, phone))
                .limit(30)
                .map(OrderDto::from)
                .toList();
        if (found.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "주문을 찾을 수 없습니다.");
        }
        return found;
    }

    @Transactional(readOnly = true)
    public List<OrderDto> listOrdersForAdmin() {
        return orderRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(OrderDto::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public OrderDto getOrderForAdmin(UUID id) {
        return OrderDto.from(requireOrder(id));
    }

    @Transactional
    public void deleteForAdmin(UUID id) {
        OrderEntity order = requireLockedOrder(id);
        if (order.getPaymentStatus() == PaymentStatus.PAID) {
            refundPaidIfNeeded(order, "관리자 주문 삭제");
        }
        restoreStock(order);
        couponService.release(order);
        orderRepository.delete(order);
    }

    @Transactional
    public OrderDto updateOrderAdmin(UUID id, AdminOrderUpdateRequest request) {
        OrderEntity order = requireLockedOrder(id);

        if (request.trackingNumber() != null) {
            order.setTrackingNumber(blankToNull(request.trackingNumber()));
        }
        if (request.carrier() != null) {
            order.setCarrier(blankToNull(request.carrier()));
        }
        if (request.note() != null) {
            order.setNote(blankToNull(request.note()));
        }
        if (request.paymentStatus() != null && !request.paymentStatus().isBlank()) {
            order.setPaymentStatus(parsePaymentStatus(request.paymentStatus()));
        }

        boolean dispatchReady = canAutoShip(order);
        if (request.status() != null && !request.status().isBlank()) {
            OrderStatus target = parseStatus(request.status());
            if (dispatchReady && isPreShip(order.getStatus()) && isPreShip(target)) {
                target = OrderStatus.SHIPPING;
            }
            applyStatus(order, target);
        } else if (dispatchReady) {
            applyStatus(order, OrderStatus.SHIPPING);
        }

        requireInvoiceIfShipped(order);
        order.touch();
        orderRepository.save(order);
        return OrderDto.from(order);
    }

    @Transactional
    public OrderDto cancelForUser(UUID userId, UUID orderId, String reason) {
        return cancelForActor(ShopActor.member(userId, null), orderId, reason, null);
    }

    @Transactional
    public OrderDto cancelForActor(ShopActor actor, UUID orderId, String reason) {
        return cancelForActor(actor, orderId, reason, null);
    }

    @Transactional
    public OrderDto cancelForActor(ShopActor actor, UUID orderId, String reason, String refProof) {
        OrderEntity order = requireLockedOrder(orderId);
        requireRefundActor(order, actor, refProof);
        if (order.getStatus() == OrderStatus.CANCELLED || order.getStatus() == OrderStatus.REFUNDED) {
            return OrderDto.from(order);
        }
        if (order.getStatus() != OrderStatus.PLACED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "주문확인 이후에는 사이트에서 환불할 수 없습니다. 문의하기로 요청해 주세요.");
        }
        String note = (reason == null || reason.isBlank()) ? "고객 취소" : reason.trim();
        if (order.getPaymentStatus() == PaymentStatus.PAID) {
            refundPaidIfNeeded(order, note);
            restoreStock(order);
            couponService.release(order);
            order.setStatus(OrderStatus.REFUNDED);
        } else {
            restoreStock(order);
            couponService.release(order);
            order.setPaymentStatus(PaymentStatus.CANCELED);
            order.setStatus(OrderStatus.CANCELLED);
        }
        order.setNote(note);
        order.touch();
        orderRepository.save(order);
        notificationService.notifyCancelled(order);
        return OrderDto.from(order);
    }

    private void refundPaidIfNeeded(OrderEntity order, String reason) {
        if (order.getPaymentStatus() != PaymentStatus.PAID) {
            return;
        }
        if (order.getPaymentKey() != null && !order.getPaymentKey().isBlank()) {
            tossPaymentsClient.cancel(order.getPaymentKey(), reason);
        }
        order.setPaymentStatus(PaymentStatus.CANCELED);
    }

    @Transactional
    public OrderDto resendShippedNotification(UUID id) {
        OrderEntity order = requireOrder(id);
        if (order.getStatus() != OrderStatus.SHIPPING && order.getStatus() != OrderStatus.DELIVERED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "배송 중인 주문만 알림을 보낼 수 있습니다.");
        }
        notificationService.notifyShipped(order);
        order.setNotifiedShipped(true);
        order.touch();
        return OrderDto.from(orderRepository.save(order));
    }

    private OrderStatus parseStatus(String value) {
        try {
            return OrderStatus.valueOf(value.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "잘못된 주문 상태입니다: " + value);
        }
    }

    private PaymentStatus parsePaymentStatus(String value) {
        try {
            return PaymentStatus.valueOf(value.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "잘못된 결제 상태입니다: " + value);
        }
    }

    private void applyStatus(OrderEntity order, OrderStatus target) {
        if (order.getStatus() == target) return;
        validateTransition(order.getStatus(), target);

        if (target == OrderStatus.SHIPPING) {
            if (order.getTrackingNumber() == null || order.getTrackingNumber().isBlank()
                    || order.getCarrier() == null || order.getCarrier().isBlank()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "운송장 번호와 택배사가 필요합니다.");
            }
            if (order.getShippedAt() == null) {
                order.setShippedAt(Instant.now());
            }
            order.setStatus(target);
            if (!order.isNotifiedShipped()) {
                notificationService.notifyShipped(order);
                order.setNotifiedShipped(true);
            }
            return;
        }
        if (target == OrderStatus.CANCELLED) {
            refundPaidIfNeeded(order, "관리자 취소");
            restoreStock(order);
            couponService.release(order);
            order.setStatus(target);
            notificationService.notifyCancelled(order);
            return;
        }
        if (target == OrderStatus.REFUNDED) {
            refundPaidIfNeeded(order, "관리자 환불");
            restoreStock(order);
            couponService.release(order);
            order.setStatus(target);
            notificationService.notifyCancelled(order);
            return;
        }
        order.setStatus(target);
        notificationService.notifyStatus(order);
    }

    private void requireInvoiceIfShipped(OrderEntity order) {
        if (order.getStatus() != OrderStatus.SHIPPING && order.getStatus() != OrderStatus.DELIVERED) {
            return;
        }
        if (order.getTrackingNumber() == null || order.getTrackingNumber().isBlank()
                || order.getCarrier() == null || order.getCarrier().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "배송중·배송완료에는 운송장 번호와 택배사가 필요합니다.");
        }
    }

    private static boolean canAutoShip(OrderEntity order) {
        return isPreShip(order.getStatus())
                && order.getTrackingNumber() != null && !order.getTrackingNumber().isBlank()
                && order.getCarrier() != null && !order.getCarrier().isBlank();
    }

    private static boolean isPreShip(OrderStatus status) {
        return status == OrderStatus.PLACED
                || status == OrderStatus.ACCEPTED
                || status == OrderStatus.IN_PRODUCTION;
    }

    private void validateTransition(OrderStatus current, OrderStatus target) {
        if (current == target) {
            return;
        }
        if (current == OrderStatus.CANCELLED || current == OrderStatus.REFUNDED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "이미 종료된 주문은 상태를 변경할 수 없습니다.");
        }
        if (target == OrderStatus.CANCELLED) {
            if (current == OrderStatus.DELIVERED) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "배송 완료된 주문은 취소할 수 없습니다. 환불로 처리하세요.");
            }
            return;
        }
        if (target == OrderStatus.REFUNDED) {
            return;
        }
        int currentIdx = FORWARD_FLOW.indexOf(current);
        int targetIdx = FORWARD_FLOW.indexOf(target);
        if (currentIdx < 0 || targetIdx < 0 || targetIdx <= currentIdx) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "이전 상태로 되돌리거나 잘못된 상태로 변경할 수 없습니다.");
        }
    }
}
