package com.objet.jewelry.notification;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

/**
 * Stub notification service. Carrier invoice lookup and SMS/Kakao Alimtalk
 * are deferred until a vendor is chosen. {@code POST /api/admin/orders/{id}/notify}
 * re-runs this log so shipping flows can be exercised without an external provider.
 */
@Service
public class LoggingNotificationService implements NotificationService {

    private static final Logger log = LoggerFactory.getLogger(LoggingNotificationService.class);

    @Override
    public void notifyShipped(String orderRef, String email, String phone) {
        String recipient = (email == null || email.isBlank()) ? phone : email;
        log.info("[NOTIFY] shipped order={} to {}", orderRef, recipient);
    }
}
