package com.objet.jewelry.notification;

public interface NotificationService {

    /**
     * Notify a customer that their order has shipped. Implementations may
     * send SMS/Kakao/email — the default implementation only logs.
     */
    void notifyShipped(String orderRef, String email, String phone);
}
