package com.objet.jewelry.notification;

import com.objet.jewelry.order.OrderStatus;

public enum AdminMailKind {
    PAID("결제 완료", "새 주문이 결제되었습니다."),
    PLACED("주문 접수", "주문이 접수되었습니다."),
    ACCEPTED("주문 확인", "주문을 확인 처리했습니다."),
    IN_PRODUCTION("제작 중", "주문이 제작에 들어갔습니다."),
    SHIPPING("출고", "주문이 출고되었습니다."),
    DELIVERED("배송 완료", "배송이 완료되었습니다."),
    CANCELLED("주문 취소", "주문이 취소되었습니다."),
    REFUNDED("환불", "주문이 환불되었습니다.");

    private final String label;
    private final String headline;

    AdminMailKind(String label, String headline) {
        this.label = label;
        this.headline = headline;
    }

    public String label() {
        return label;
    }

    public String headline() {
        return headline;
    }

    public static AdminMailKind fromStatus(OrderStatus status) {
        return switch (status) {
            case PLACED -> PLACED;
            case ACCEPTED -> ACCEPTED;
            case IN_PRODUCTION -> IN_PRODUCTION;
            case SHIPPING -> SHIPPING;
            case DELIVERED -> DELIVERED;
            case CANCELLED -> CANCELLED;
            case REFUNDED -> REFUNDED;
        };
    }
}
