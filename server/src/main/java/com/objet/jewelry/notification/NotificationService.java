package com.objet.jewelry.notification;

public interface NotificationService {

    void notifyPaid(String orderRef, String email, long amount);

    void notifyShipped(
            String orderRef,
            String email,
            String phone,
            String carrier,
            String trackingNumber,
            String trackingUrl
    );

    void notifyCancelled(String orderRef, String email, String status);
}
