package com.objet.jewelry.notification;

import com.objet.jewelry.order.CarrierTracking;
import com.objet.jewelry.order.OrderEntity;
import com.objet.jewelry.order.OrderItemEntity;
import com.objet.jewelry.order.PaymentStatus;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;

public record OrderMailModel(
        AdminMailKind kind,
        String orderRef,
        String adminUrl,
        String customerName,
        String customerEmail,
        String customerPhone,
        String shippingName,
        String shippingPhone,
        String shippingAddress,
        String shippingMemo,
        String paymentStatus,
        String paymentMethod,
        String totalAmount,
        String carrier,
        String trackingNumber,
        String trackingUrl,
        String note,
        String orderedAt,
        String paidAt,
        List<Item> items
) {

    private static final ZoneId SEOUL = ZoneId.of("Asia/Seoul");
    private static final DateTimeFormatter CLOCK = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm").withZone(SEOUL);

    public record Item(
            String name,
            String ref,
            String size,
            String material,
            String gemstone,
            String engraving,
            int quantity,
            long lineTotal
    ) {
        public String text() {
            StringBuilder line = new StringBuilder();
            line.append(blank(name, "상품"));
            if (present(ref)) {
                line.append(" · ").append(ref.trim());
            }
            appendDetail(line, "사이즈", size);
            appendDetail(line, "소재", material);
            appendDetail(line, "스톤", gemstone);
            appendDetail(line, "각인", engraving);
            line.append(" · ").append(quantity).append("개 · ").append(won(lineTotal));
            return line.toString();
        }

        private static void appendDetail(StringBuilder line, String label, String value) {
            if (present(value)) {
                line.append(" · ").append(label).append(' ').append(value.trim());
            }
        }
    }

    public static OrderMailModel sample(AdminMailKind kind, String adminUrl) {
        boolean shipped = kind == AdminMailKind.SHIPPING || kind == AdminMailKind.DELIVERED;
        return new OrderMailModel(
                kind,
                "TEST-" + kind.name(),
                adminUrl,
                "테스트 고객",
                "buyer@example.com",
                "010-0000-0000",
                "테스트 수령인",
                "010-0000-0000",
                "서울시 종로구 테스트로 1",
                "부재 시 문 앞",
                "결제 완료",
                "카드",
                won(1_240_000),
                shipped ? "CJ대한통운" : "",
                shipped ? "123456789012" : "",
                shipped ? "https://trace.cjlogistics.com/next/tracking.html?wblNo=123456789012" : "",
                "관리자 화면에서 보낸 테스트 메일입니다. 실제 주문이 아닙니다.",
                "2026-12-13 16:00",
                "2026-12-13 16:05",
                List.of(new Item("Halo, narrow", "OBJ-R-014", "11", "14k yellow gold", "", "AB", 1, 1_240_000))
        );
    }

    public static OrderMailModel from(OrderEntity order, AdminMailKind kind, String adminUrl) {
        List<Item> items = order.getItems().stream().map(OrderMailModel::item).toList();
        return new OrderMailModel(
                kind,
                order.getRef(),
                adminUrl,
                order.getCustomerName(),
                order.getCustomerEmail(),
                order.getCustomerPhone(),
                order.getShippingName(),
                order.getShippingPhone(),
                order.getShippingAddress(),
                order.getShippingMemo(),
                paymentLabel(order.getPaymentStatus()),
                order.getPaymentMethod(),
                won(order.getTotalAmount()),
                CarrierTracking.label(order.getCarrier()),
                order.getTrackingNumber(),
                CarrierTracking.trackingUrl(order.getCarrier(), order.getTrackingNumber()),
                order.getNote(),
                clock(order.getCreatedAt()),
                clock(order.getPaidAt()),
                items
        );
    }

    private static Item item(OrderItemEntity entity) {
        return new Item(
                entity.getProductName(),
                entity.getProductRef(),
                entity.getSizeLabel(),
                entity.getMaterialLabel(),
                entity.getGemstoneLabel(),
                entity.getEngraving(),
                entity.getQuantity(),
                entity.lineTotal()
        );
    }

    public static String won(long amount) {
        return String.format(Locale.KOREA, "%,d원", amount);
    }

    private static String paymentLabel(PaymentStatus status) {
        if (status == null) {
            return "";
        }
        return switch (status) {
            case PENDING -> "결제 대기";
            case PAID -> "결제 완료";
            case FAILED -> "결제 실패";
            case CANCELED -> "결제 취소";
            case REFUNDED -> "환불 완료";
        };
    }

    private static String clock(Instant instant) {
        return instant == null ? "" : CLOCK.format(instant);
    }

    private static boolean present(String value) {
        return value != null && !value.isBlank();
    }

    private static String blank(String value, String fallback) {
        return present(value) ? value.trim() : fallback;
    }
}
