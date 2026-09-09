package com.objet.jewelry.service;

import com.objet.jewelry.auth.AppUser;
import com.objet.jewelry.auth.AppUserRepository;
import com.objet.jewelry.cart.CartItemEntity;
import com.objet.jewelry.cart.CartRepository;
import com.objet.jewelry.catalog.ProductEntity;
import com.objet.jewelry.catalog.ProductRepository;
import com.objet.jewelry.catalog.ProductSizeEmbeddable;
import com.objet.jewelry.notification.NotificationService;
import com.objet.jewelry.order.AdminOrderUpdateRequest;
import com.objet.jewelry.order.CreateOrderRequest;
import com.objet.jewelry.order.OrderDto;
import com.objet.jewelry.order.OrderEntity;
import com.objet.jewelry.order.OrderItemEntity;
import com.objet.jewelry.order.OrderItemRequest;
import com.objet.jewelry.order.OrderRepository;
import com.objet.jewelry.order.OrderStatus;
import com.objet.jewelry.order.PaymentStatus;
import com.objet.jewelry.payment.ConfirmPaymentRequest;
import com.objet.jewelry.payment.FailPaymentRequest;
import com.objet.jewelry.payment.TossConfirmResponse;
import com.objet.jewelry.payment.TossPaymentsClient;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class OrderService {

    private static final List<OrderStatus> FORWARD_FLOW = List.of(
            OrderStatus.PLACED, OrderStatus.ACCEPTED, OrderStatus.IN_PRODUCTION,
            OrderStatus.SHIPPING, OrderStatus.DELIVERED
    );
    private static final SecureRandom RANDOM = new SecureRandom();

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final CartRepository cartRepository;
    private final AppUserRepository appUserRepository;
    private final NotificationService notificationService;
    private final TossPaymentsClient tossPaymentsClient;

    public OrderService(
            OrderRepository orderRepository,
            ProductRepository productRepository,
            CartRepository cartRepository,
            AppUserRepository appUserRepository,
            NotificationService notificationService,
            TossPaymentsClient tossPaymentsClient
    ) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.cartRepository = cartRepository;
        this.appUserRepository = appUserRepository;
        this.notificationService = notificationService;
        this.tossPaymentsClient = tossPaymentsClient;
    }

    private record ResolvedLine(ProductEntity product, String sizeLabel, int quantity, String engraving) {
    }

    @Transactional
    public OrderDto createOrder(UUID userId, CreateOrderRequest request) {
        cancelUnpaidPending(userId);

        List<ResolvedLine> lines = new ArrayList<>();

        if (request.isFromCart()) {
            List<CartItemEntity> cartItems = cartRepository.findAllByUserIdOrderByCreatedAtAsc(userId);
            if (cartItems.isEmpty()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "장바구니가 비어 있습니다.");
            }
            for (CartItemEntity cartItem : cartItems) {
                ProductEntity product = productRepository.findById(cartItem.getProductId())
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "상품을 찾을 수 없습니다."));
                lines.add(new ResolvedLine(product, cartItem.getSizeLabel(), cartItem.getQuantity(), cartItem.getEngraving()));
            }
        } else {
            if (request.items() == null || request.items().isEmpty()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "주문 항목이 없습니다.");
            }
            for (OrderItemRequest item : request.items()) {
                ProductEntity product = productRepository.findByIdx(item.productIdx())
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "상품을 찾을 수 없습니다: " + item.productIdx()));
                lines.add(new ResolvedLine(product, item.size(), item.quantity(), item.engraving()));
            }
        }

        OrderEntity order = OrderEntity.create(generateRef(), userId);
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

        persistShippingProfile(userId, request);

        long total = 0;
        for (ResolvedLine line : lines) {
            decrementStock(line.product(), line.sizeLabel(), line.quantity());
            productRepository.save(line.product());
            long unitPrice = line.product().getPrice();
            order.addItem(new OrderItemEntity(
                    line.product().getId(),
                    line.product().getIdx(),
                    line.product().getName(),
                    line.product().getRef(),
                    line.sizeLabel(),
                    line.engraving(),
                    unitPrice,
                    line.quantity()
            ));
            total += unitPrice * line.quantity();
        }
        order.setTotalAmount(total);

        orderRepository.save(order);
        return OrderDto.from(order);
    }

    @Transactional
    public OrderDto confirmPayment(UUID userId, ConfirmPaymentRequest request) {
        OrderEntity order = orderRepository.findByRef(request.orderId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "주문을 찾을 수 없습니다."));
        if (!order.getUserId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "주문을 찾을 수 없습니다.");
        }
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
        if (toss.totalAmount() != null && toss.totalAmount() != order.getTotalAmount()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "결제 금액이 주문 금액과 다릅니다.");
        }

        order.setPaymentStatus(PaymentStatus.PAID);
        order.setPaymentKey(toss.paymentKey() != null ? toss.paymentKey() : request.paymentKey());
        order.setPaymentMethod(toss.methodLabel());
        order.setPaidAt(Instant.now());
        order.touch();
        orderRepository.save(order);

        if (order.isFromCart()) {
            cartRepository.deleteAllByUserId(userId);
        }
        return OrderDto.from(order);
    }

    @Transactional
    public OrderDto failUnpaidOrder(UUID userId, FailPaymentRequest request) {
        OrderEntity order = orderRepository.findByRef(request.orderId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "주문을 찾을 수 없습니다."));
        if (!order.getUserId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "주문을 찾을 수 없습니다.");
        }
        if (order.getPaymentStatus() == PaymentStatus.PAID) {
            return OrderDto.from(order);
        }
        if (order.getPaymentStatus() == PaymentStatus.PENDING) {
            restoreStock(order);
            order.setPaymentStatus(PaymentStatus.FAILED);
            order.setStatus(OrderStatus.CANCELLED);
            if (request.message() != null && !request.message().isBlank() && (order.getNote() == null || order.getNote().isBlank())) {
                order.setNote("결제 실패: " + request.message());
            }
            order.touch();
            orderRepository.save(order);
        }
        return OrderDto.from(order);
    }

    private void cancelUnpaidPending(UUID userId) {
        List<OrderEntity> pending = orderRepository.findAllByUserIdAndPaymentStatus(userId, PaymentStatus.PENDING);
        for (OrderEntity previous : pending) {
            restoreStock(previous);
            previous.setPaymentStatus(PaymentStatus.CANCELED);
            previous.setStatus(OrderStatus.CANCELLED);
            previous.touch();
            orderRepository.save(previous);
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

    private String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value;
    }

    private void decrementStock(ProductEntity product, String sizeLabel, int quantity) {
        if (product.getSizes().isEmpty()) {
            return;
        }
        ProductSizeEmbeddable size = findSize(product, sizeLabel)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "선택한 사이즈를 찾을 수 없습니다: " + product.getName() + " (" + sizeLabel + ")"
                ));
        if (size.getQuantity() < quantity) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "재고가 부족합니다: " + product.getName() + " (" + size.getLabel() + ")"
            );
        }
        size.setQuantity(size.getQuantity() - quantity);
    }

    private void restoreStock(OrderEntity order) {
        for (OrderItemEntity item : order.getItems()) {
            productRepository.findById(item.getProductId()).ifPresent(product -> {
                findSize(product, item.getSizeLabel()).ifPresent(size ->
                        size.setQuantity(size.getQuantity() + item.getQuantity()));
                productRepository.save(product);
            });
        }
    }

    private Optional<ProductSizeEmbeddable> findSize(ProductEntity product, String sizeLabel) {
        String target = sizeLabel == null ? "" : sizeLabel.trim();
        return product.getSizes().stream()
                .filter(sz -> sz.getLabel() != null && sz.getLabel().trim().equalsIgnoreCase(target))
                .findFirst();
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

    @Transactional(readOnly = true)
    public OrderDto getOrderForUser(UUID id, UUID userId, boolean isAdmin) {
        OrderEntity order = requireOrder(id);
        if (!isAdmin && !order.getUserId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "주문을 찾을 수 없습니다.");
        }
        return OrderDto.from(order);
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
    public OrderDto updateOrderAdmin(UUID id, AdminOrderUpdateRequest request) {
        OrderEntity order = requireOrder(id);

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

        if (request.status() != null && !request.status().isBlank()) {
            OrderStatus target = parseStatus(request.status());
            validateTransition(order.getStatus(), target);

            if (target == OrderStatus.SHIPPING) {
                if (order.getTrackingNumber() == null || order.getTrackingNumber().isBlank()) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "운송장 번호가 필요합니다.");
                }
                if (order.getShippedAt() == null) {
                    order.setShippedAt(Instant.now());
                }
                order.setStatus(target);
                if (!order.isNotifiedShipped()) {
                    notificationService.notifyShipped(order.getRef(), order.getCustomerEmail(), order.getCustomerPhone());
                    order.setNotifiedShipped(true);
                }
            } else if (target == OrderStatus.CANCELLED) {
                refundPaidIfNeeded(order, "관리자 취소");
                restoreStock(order);
                order.setStatus(target);
            } else if (target == OrderStatus.REFUNDED) {
                refundPaidIfNeeded(order, "관리자 환불");
                order.setStatus(target);
            } else {
                order.setStatus(target);
            }
        }

        order.touch();
        orderRepository.save(order);
        return OrderDto.from(order);
    }

    @Transactional
    public OrderDto cancelForUser(UUID userId, UUID orderId, String reason) {
        OrderEntity order = requireOrder(orderId);
        if (!order.getUserId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "주문을 찾을 수 없습니다.");
        }
        if (order.getStatus() == OrderStatus.CANCELLED || order.getStatus() == OrderStatus.REFUNDED) {
            return OrderDto.from(order);
        }
        if (order.getStatus() != OrderStatus.PLACED && order.getStatus() != OrderStatus.ACCEPTED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "제작이 시작된 주문은 문의로 취소해 주세요.");
        }
        String note = (reason == null || reason.isBlank()) ? "고객 취소" : reason.trim();
        if (order.getPaymentStatus() == PaymentStatus.PAID) {
            refundPaidIfNeeded(order, note);
            restoreStock(order);
            order.setStatus(OrderStatus.REFUNDED);
        } else {
            restoreStock(order);
            order.setPaymentStatus(PaymentStatus.CANCELED);
            order.setStatus(OrderStatus.CANCELLED);
        }
        order.setNote(note);
        order.touch();
        orderRepository.save(order);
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
        notificationService.notifyShipped(order.getRef(), order.getCustomerEmail(), order.getCustomerPhone());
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
