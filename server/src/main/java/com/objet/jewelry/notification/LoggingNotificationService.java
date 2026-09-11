package com.objet.jewelry.notification;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

/**
 * 1단계 트랜잭셔널 안내. SMTP·알림톡은 아직 없고, 같은 이벤트를 서버 로그에 남긴다.
 */
@Service
public class LoggingNotificationService implements NotificationService {

    private static final Logger log = LoggerFactory.getLogger(LoggingNotificationService.class);

    @Override
    public void notifyPaid(String orderRef, String email, long amount) {
        log.info("[NOTIFY] paid order={} email={} amount={}", orderRef, email, amount);
    }

    @Override
    public void notifyShipped(
            String orderRef,
            String email,
            String phone,
            String carrier,
            String trackingNumber,
            String trackingUrl
    ) {
        String recipient = (email == null || email.isBlank()) ? phone : email;
        log.info(
                "[NOTIFY] shipped order={} to={} carrier={} tracking={} url={}",
                orderRef,
                recipient,
                carrier,
                trackingNumber,
                trackingUrl
        );
    }

    @Override
    public void notifyCancelled(String orderRef, String email, String status) {
        log.info("[NOTIFY] cancelled order={} email={} status={}", orderRef, email, status);
    }
}
