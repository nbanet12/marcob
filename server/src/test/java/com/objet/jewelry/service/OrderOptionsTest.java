package com.objet.jewelry.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import com.objet.jewelry.auth.*;
import com.objet.jewelry.cart.CartRepository;
import com.objet.jewelry.catalog.*;
import com.objet.jewelry.notification.NotificationService;
import com.objet.jewelry.order.*;
import com.objet.jewelry.payment.*;
import java.util.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.test.util.ReflectionTestUtils;

class OrderOptionsTest {
    private final OrderRepository orders = mock(OrderRepository.class);
    private final ProductRepository products = mock(ProductRepository.class);
    private final CartRepository cart = mock(CartRepository.class);
    private final AppUserRepository users = mock(AppUserRepository.class);
    private final UUID userId = UUID.randomUUID();
    private OrderService service;
    private ProductEntity product;

    @BeforeEach void setup() {
        CartService carts = new CartService(cart, products);
        service = new OrderService(orders, products, cart, carts, users, mock(NotificationService.class), mock(TossPaymentsClient.class), mock(CouponService.class));
        when(users.lockForPurchase(userId)).thenReturn(Optional.of(new AppUser(userId, "buyer@example.test", "Buyer", UserRole.USER)));
        product = ProductEntity.create("ring");
        product.setName("Ring"); product.setRef("R1"); product.setPrice(100_000);
        ReflectionTestUtils.setField(product, "idx", 77L);
        product.setMaterials(List.of(new ProductOptionEmbeddable("Gold", 40_000)));
        product.setGemstones(List.of(new ProductOptionEmbeddable("Ruby", 5_000)));
        product.setSizes(List.of(new ProductSizeEmbeddable("M", 2, 1_000, false)));
        when(products.lockByIdx(77L)).thenReturn(Optional.of(product));
        when(products.lockById("ring")).thenReturn(Optional.of(product));
    }
    private CreateOrderRequest request() {
        return new CreateOrderRequest(false, List.of(new OrderItemRequest(77L, "M", "Gold", "Ruby", null, 2)),
                "Buyer", "01012345678", "Seoul", null, null, null, null, null, null, null, null, false, null);
    }
    @Test void reservesFiniteStockSnapshotsPricesAndRestoresOnlyOnceAfterFailure() {
        var result = service.createOrder(userId, request());
        assertEquals(292_000, result.totalAmount());
        assertEquals(0, product.getSizes().get(0).getQuantity());
        assertEquals(40_000, result.items().get(0).materialPrice());
        assertEquals("Ruby", result.items().get(0).gemstoneLabel());
        var saved = ArgumentCaptor.forClass(OrderEntity.class);
        verify(orders).save(saved.capture());
        var order = saved.getValue();
        when(orders.lockByRef(order.getRef())).thenReturn(Optional.of(order));
        product.setPrice(999_999);
        assertEquals(146_000, OrderDto.from(order).items().get(0).unitPrice());
        service.failUnpaidOrder(userId, new FailPaymentRequest(order.getRef(), "TEST", "failure"));
        service.failUnpaidOrder(userId, new FailPaymentRequest(order.getRef(), "TEST", "failure"));
        assertEquals(2, product.getSizes().get(0).getQuantity());
    }
    @Test void repeatedAdminCancellationDoesNotRestoreTwice() {
        service.createOrder(userId, request());
        var saved = ArgumentCaptor.forClass(OrderEntity.class);
        verify(orders).save(saved.capture());
        var order = saved.getValue();
        UUID id = UUID.randomUUID();
        when(orders.lockById(id)).thenReturn(Optional.of(order));
        var update = new AdminOrderUpdateRequest("CANCELLED", null, null, null, null);
        service.updateOrderAdmin(id, update);
        service.updateOrderAdmin(id, update);
        assertEquals(2, product.getSizes().get(0).getQuantity());
    }

    @Test void unlimitedStockIsNotDecrementedOrRestoredAfterChangingInventoryMode() {
        product.setSizes(List.of(new ProductSizeEmbeddable("M", 0, 0, true)));
        service.createOrder(userId, request());
        assertEquals(0, product.getSizes().get(0).getQuantity());
        var saved = ArgumentCaptor.forClass(OrderEntity.class);
        verify(orders).save(saved.capture());
        var order = saved.getValue();
        assertFalse(order.getItems().get(0).isInventoryReserved());
        product.setSizes(List.of(new ProductSizeEmbeddable("M", 1, 0, false)));
        when(orders.lockByRef(order.getRef())).thenReturn(Optional.of(order));
        service.failUnpaidOrder(userId, new FailPaymentRequest(order.getRef(), "TEST", "failure"));
        assertEquals(1, product.getSizes().get(0).getQuantity());
    }

    @Test void guestOrderKeepsEngravingAndGuestKey() {
        product.setEngravingEnabled(true);
        var guest = com.objet.jewelry.shop.ShopActor.guest("guest-test-key-abcdefghijklmnopqrstuv");
        var body = new CreateOrderRequest(
                false,
                List.of(new OrderItemRequest(77L, "M", "Gold", "Ruby", "MARCOB", 1)),
                "Guest", "01012345678", "Seoul", null, "Guest", "guest@example.test", "01012345678",
                null, null, null, null, false, null
        );
        var result = service.createOrder(guest, body);
        assertTrue(result.guest());
        assertNull(result.userId());
        assertEquals("MARCOB", result.items().get(0).engraving());
        var saved = ArgumentCaptor.forClass(OrderEntity.class);
        verify(orders).save(saved.capture());
        assertEquals("guest-test-key-abcdefghijklmnopqrstuv", saved.getValue().getGuestKey());
        assertNull(saved.getValue().getUserId());
    }
}
