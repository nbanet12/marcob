package com.objet.jewelry.admin;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.util.Set;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

/** Service transactions have completed before MVC afterCompletion is invoked. */
@Component
public class AdminMutationInterceptor implements HandlerInterceptor {
    private static final Set<String> WRITE_METHODS = Set.of("POST", "PUT", "PATCH", "DELETE");
    private final AdminEventService events;

    public AdminMutationInterceptor(AdminEventService events) { this.events = events; }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response,
                                Object handler, Exception exception) {
        if (exception != null || response.getStatus() >= 400 || !WRITE_METHODS.contains(request.getMethod())) return;
        String path = request.getRequestURI().substring(request.getContextPath().length());
        if (path.startsWith("/api/admin/")) {
            String[] parts = path.split("/");
            events.publishAfterCommit(parts.length > 3 ? parts[3] : "admin");
        } else if (path.startsWith("/api/orders") || path.startsWith("/api/payments/")) {
            events.publishAfterCommit("orders");
        } else if (path.startsWith("/api/inquiries") || path.startsWith("/api/custom-requests")) {
            events.publishAfterCommit("queue");
        } else if (path.equals("/api/auth/register") || path.startsWith("/api/auth/me")) {
            events.publishAfterCommit("users");
        }
    }
}
