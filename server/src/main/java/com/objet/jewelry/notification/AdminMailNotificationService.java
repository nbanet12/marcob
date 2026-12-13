package com.objet.jewelry.notification;

import com.objet.jewelry.order.OrderEntity;
import com.objet.jewelry.order.OrderStatus;
import java.util.concurrent.Executor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

/**
 * 주문 상태 알림은 고객이 아니라 운영 Gmail로 보낸다.
 * 앱 비밀번호가 없으면 주문을 막지 않고 로그만 남긴다.
 */
@Service
public class AdminMailNotificationService implements NotificationService {

    private static final Logger log = LoggerFactory.getLogger(AdminMailNotificationService.class);

    private final AdminMailProperties properties;
    private final AdminMailTransport transport;
    private final String publicOrigin;
    private final Executor executor;

    @Autowired
    public AdminMailNotificationService(
            AdminMailProperties properties,
            AdminMailTransport transport,
            @Value("${app.public-origin:http://localhost:5173}") String publicOrigin
    ) {
        this(properties, transport, publicOrigin, command -> {
            Thread thread = new Thread(command, "admin-mail");
            thread.setDaemon(true);
            thread.start();
        });
    }

    AdminMailNotificationService(
            AdminMailProperties properties,
            AdminMailTransport transport,
            String publicOrigin,
            Executor executor
    ) {
        this.properties = properties;
        this.transport = transport;
        this.publicOrigin = publicOrigin == null ? "" : publicOrigin.trim().replaceAll("/+$", "");
        this.executor = executor;
    }

    @Override
    public void notifyPaid(OrderEntity order) {
        enqueue(order, AdminMailKind.PAID);
    }

    @Override
    public void notifyShipped(OrderEntity order) {
        enqueue(order, AdminMailKind.SHIPPING);
    }

    @Override
    public void notifyCancelled(OrderEntity order) {
        AdminMailKind kind = order.getStatus() == OrderStatus.REFUNDED
                ? AdminMailKind.REFUNDED
                : AdminMailKind.CANCELLED;
        enqueue(order, kind);
    }

    @Override
    public void notifyStatus(OrderEntity order) {
        enqueue(order, AdminMailKind.fromStatus(order.getStatus()));
    }

    private void enqueue(OrderEntity order, AdminMailKind kind) {
        OrderMailModel model = OrderMailModel.from(order, kind, adminUrl(order));
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    executor.execute(() -> deliver(model));
                }
            });
            return;
        }
        executor.execute(() -> deliver(model));
    }

    public AdminMailResult sendTest(AdminMailKind kind) {
        String link = publicOrigin.isBlank() ? "" : publicOrigin + "/admin/orders";
        return deliver(OrderMailModel.sample(kind, link));
    }

    AdminMailResult deliver(OrderMailModel model) {
        OrderMailTemplates.Rendered rendered = OrderMailTemplates.render(model);
        if (!properties.isReady()) {
            log.info(
                    "[NOTIFY] admin-mail skipped kind={} order={} missing={}",
                    model.kind(),
                    model.orderRef(),
                    properties.skipReason()
            );
            return new AdminMailResult(model.kind().name(), model.kind().label(), false, "", missingDetail());
        }
        try {
            transport.send(properties.from(), properties.recipients(), replyTo(model), rendered);
            log.info(
                    "[NOTIFY] admin-mail sent kind={} order={} to={}",
                    model.kind(),
                    model.orderRef(),
                    properties.logLabel()
            );
            return new AdminMailResult(model.kind().name(), model.kind().label(), true, properties.logLabel(), "보냈습니다.");
        } catch (RuntimeException ex) {
            log.error("[NOTIFY] admin-mail failed kind={} order={}", model.kind(), model.orderRef(), ex);
            return new AdminMailResult(model.kind().name(), model.kind().label(), false, properties.logLabel(), failureDetail(ex));
        }
    }

    private String missingDetail() {
        return switch (properties.skipReason()) {
            case "GOOGLE_ACCOUNT" -> "GOOGLE_ACCOUNT가 없어 보내지 못했습니다.";
            case "GOOGLE_APP_PASSWORD" -> "GOOGLE_APP_PASSWORD가 없어 보내지 못했습니다.";
            default -> "수신 주소가 없어 보내지 못했습니다.";
        };
    }

    private String failureDetail(RuntimeException ex) {
        Throwable cause = ex.getCause() == null ? ex : ex.getCause();
        String message = cause.getMessage() == null ? "" : cause.getMessage().trim();
        String secret = properties.appPassword();
        if (!secret.isBlank() && message.contains(secret)) {
            message = "인증에 실패했습니다.";
        }
        if (message.length() > 180) {
            message = message.substring(0, 180);
        }
        return message.isBlank() ? "발송에 실패했습니다." : "발송에 실패했습니다. " + message;
    }

    private String adminUrl(OrderEntity order) {
        if (publicOrigin.isBlank() || order.getId() == null) {
            return "";
        }
        return publicOrigin + "/admin/orders/" + order.getId();
    }

    private static String replyTo(OrderMailModel model) {
        if (model.orderRef() != null && model.orderRef().startsWith("TEST-")) {
            return null;
        }
        String email = model.customerEmail();
        if (email == null || !email.contains("@")) {
            return null;
        }
        return email.trim();
    }
}
