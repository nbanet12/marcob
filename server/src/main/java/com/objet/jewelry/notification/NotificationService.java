package com.objet.jewelry.notification;

import com.objet.jewelry.order.OrderEntity;

public interface NotificationService {

    void notifyPaid(OrderEntity order);

    void notifyShipped(OrderEntity order);

    void notifyCancelled(OrderEntity order);

    void notifyStatus(OrderEntity order);
}
