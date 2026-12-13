package com.objet.jewelry.notification;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.objet.jewelry.order.OrderEntity;
import com.objet.jewelry.order.OrderItemEntity;
import com.objet.jewelry.order.OrderStatus;
import com.objet.jewelry.order.PaymentStatus;
import java.lang.reflect.Field;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.Executor;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

class AdminMailTest {

    private final RecordingTransport transport = new RecordingTransport();

    @AfterEach
    void clearTransaction() {
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.clearSynchronization();
        }
    }

    @Test
    void appPasswordSpacesAreRemovedAndBlankPasswordDoesNotSend() {
        AdminMailProperties properties = properties("ops@marcob.test", "abcd efgh ijkl mnop", "");
        assertEquals("abcdefghijklmnop", properties.appPassword());
        assertTrue(properties.isReady());
        assertEquals(List.of("ops@marcob.test"), properties.recipients());

        AdminMailProperties missing = properties("ops@marcob.test", "", "");
        assertFalse(missing.isReady());
        assertEquals("GOOGLE_APP_PASSWORD", missing.skipReason());

        service(missing).notifyPaid(sample());
        assertEquals(0, transport.calls);
    }

    @Test
    void eachStatusRendersItsOwnTemplateAndEscapesCustomerText() {
        OrderEntity order = sample();
        order.setCustomerName("<img src=x onerror=alert(1)>");
        for (AdminMailKind kind : AdminMailKind.values()) {
            OrderMailTemplates.Rendered rendered = OrderMailTemplates.render(
                    OrderMailModel.from(order, kind, "http://localhost:5173/admin/orders/1")
            );
            assertTrue(rendered.subject().contains(kind.label()), kind.name());
            assertTrue(rendered.text().contains(kind.headline()), kind.name());
            assertTrue(rendered.html().contains(OrderMailTemplates.esc(kind.headline())), kind.name());
            assertFalse(rendered.html().contains("<img"), kind.name());
            assertTrue(rendered.html().contains("&lt;img"), kind.name());
        }
        assertEquals(AdminMailKind.REFUNDED, AdminMailKind.fromStatus(OrderStatus.REFUNDED));
        assertEquals(AdminMailKind.SHIPPING, AdminMailKind.fromStatus(OrderStatus.SHIPPING));
    }

    @Test
    void paidMailGoesToOperatorsAndRepliesToTheCustomer() throws Exception {
        OrderEntity order = sample();
        Field id = OrderEntity.class.getDeclaredField("id");
        id.setAccessible(true);
        UUID orderId = UUID.randomUUID();
        id.set(order, orderId);

        service(properties("ops@marcob.test", "abcdefghijklmnop", "ops@marcob.test, desk@marcob.test"))
                .notifyPaid(order);

        assertEquals(1, transport.calls);
        assertEquals(List.of("ops@marcob.test", "desk@marcob.test"), transport.to);
        assertFalse(transport.to.contains("buyer@example.com"));
        assertEquals("buyer@example.com", transport.replyTo);
        assertEquals("ops@marcob.test", transport.from);
        assertTrue(transport.mail.subject().startsWith("[Marcob] 결제 완료"));
        assertTrue(transport.mail.text().contains("Halo, narrow"));
        assertTrue(transport.mail.text().contains("1,240,000원"));
        assertTrue(transport.mail.html().contains("/admin/orders/" + orderId));
    }

    @Test
    void refundAndShippingUseTheirTemplates() {
        AdminMailNotificationService service = service(properties("ops@marcob.test", "abcdefghijklmnop", ""));
        OrderEntity refunded = sample();
        refunded.setStatus(OrderStatus.REFUNDED);
        refunded.setNote("고객 취소");
        service.notifyCancelled(refunded);
        assertTrue(transport.mail.subject().contains("환불"));
        assertTrue(transport.mail.text().contains("고객 취소"));

        OrderEntity shipped = sample();
        shipped.setStatus(OrderStatus.SHIPPING);
        shipped.setCarrier("CJ");
        shipped.setTrackingNumber("1234");
        service.notifyShipped(shipped);
        assertTrue(transport.mail.subject().contains("출고"));
        assertTrue(transport.mail.text().contains("CJ대한통운"));
        assertTrue(transport.mail.text().contains("1234"));
        assertTrue(transport.mail.html().contains("trace.cjlogistics.com"));
    }

    @Test
    void mailWaitsUntilTheOrderTransactionCommits() {
        TransactionSynchronizationManager.initSynchronization();
        service(properties("ops@marcob.test", "abcdefghijklmnop", "")).notifyStatus(accepted());
        assertEquals(0, transport.calls);
        for (TransactionSynchronization synchronization : new ArrayList<>(TransactionSynchronizationManager.getSynchronizations())) {
            synchronization.afterCommit();
        }
        assertEquals(1, transport.calls);
        assertTrue(transport.mail.subject().contains("주문 확인"));
    }

    @Test
    void testButtonSendsOneSamplePerTemplate() {
        AdminMailNotificationService ready = service(properties("ops@marcob.test", "abcdefghijklmnop", ""));
        for (AdminMailKind kind : AdminMailKind.values()) {
            AdminMailResult result = ready.sendTest(kind);
            assertTrue(result.sent(), kind.name());
            assertEquals(kind.name(), result.kind());
            assertTrue(transport.mail.subject().contains("TEST-" + kind.name()), kind.name());
            assertTrue(transport.mail.text().contains("실제 주문이 아닙니다"), kind.name());
            assertNull(transport.replyTo);
        }
        assertEquals(AdminMailKind.values().length, transport.calls);

        AdminMailResult skipped = service(properties("ops@marcob.test", "", "")).sendTest(AdminMailKind.REFUNDED);
        assertFalse(skipped.sent());
        assertTrue(skipped.detail().contains("GOOGLE_APP_PASSWORD"));
        assertEquals(AdminMailKind.values().length, transport.calls);
    }

    @Test
    void smtpFailureDoesNotEscapeTheNotifier() {
        AdminMailProperties properties = properties("ops@marcob.test", "abcdefghijklmnop", "");
        AdminMailNotificationService service = new AdminMailNotificationService(
                properties,
                (from, to, replyTo, mail) -> {
                    throw new IllegalStateException("smtp down");
                },
                "http://localhost:5173",
                Runnable::run
        );
        service.notifyPaid(sample());
    }

    private AdminMailNotificationService service(AdminMailProperties properties) {
        return new AdminMailNotificationService(properties, transport, "http://localhost:5173", Runnable::run);
    }

    private static AdminMailProperties properties(String account, String password, String to) {
        AdminMailProperties properties = new AdminMailProperties();
        properties.setAccount(account);
        properties.setAppPassword(password);
        properties.setTo(to);
        return properties;
    }

    private static OrderEntity sample() {
        OrderEntity order = OrderEntity.create("ORD100", UUID.randomUUID());
        order.setCustomerName("홍길동");
        order.setCustomerEmail("buyer@example.com");
        order.setCustomerPhone("010-0000-0000");
        order.setShippingName("홍길동");
        order.setShippingPhone("010-0000-0000");
        order.setShippingAddress("서울시 종로구");
        order.setPaymentStatus(PaymentStatus.PAID);
        order.setPaymentMethod("카드");
        order.setTotalAmount(1_240_000);
        order.setPaidAt(Instant.parse("2026-12-13T07:00:00Z"));
        order.addItem(new OrderItemEntity("p1", 1L, "Halo, narrow", "OBJ-R-014", "11", "AB", 1_240_000, 1));
        return order;
    }

    private static OrderEntity accepted() {
        OrderEntity order = sample();
        order.setStatus(OrderStatus.ACCEPTED);
        return order;
    }

    private static final class RecordingTransport implements AdminMailTransport {
        private int calls;
        private String from;
        private List<String> to;
        private String replyTo;
        private OrderMailTemplates.Rendered mail;

        @Override
        public void send(String from, List<String> to, String replyTo, OrderMailTemplates.Rendered mail) {
            calls++;
            this.from = from;
            this.to = List.copyOf(to);
            this.replyTo = replyTo;
            this.mail = mail;
        }
    }
}
