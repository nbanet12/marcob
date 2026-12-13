package com.objet.jewelry.notification;

import java.util.List;

public interface AdminMailTransport {

    void send(String from, List<String> to, String replyTo, OrderMailTemplates.Rendered mail);
}
