package com.objet.jewelry.controller;

import com.objet.jewelry.notification.AdminMailKind;
import com.objet.jewelry.notification.AdminMailNotificationService;
import com.objet.jewelry.notification.AdminMailResult;
import java.util.Locale;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/admin/mail")
@PreAuthorize("hasRole('ADMIN')")
public class AdminMailController {

    private final AdminMailNotificationService notifications;

    public AdminMailController(AdminMailNotificationService notifications) {
        this.notifications = notifications;
    }

    @PostMapping("/test/{kind}")
    public AdminMailResult test(@PathVariable String kind) {
        AdminMailKind parsed;
        try {
            parsed = AdminMailKind.valueOf(kind.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "없는 메일 종류입니다.");
        }
        return notifications.sendTest(parsed);
    }
}
