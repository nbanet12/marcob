package com.objet.jewelry.controller;

import com.objet.jewelry.auth.AuthUserPrincipal;
import com.objet.jewelry.cms.NewsletterService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class NewsletterController {

    public record SubscribeRequest(@NotBlank @Email String email) {
    }

    private final NewsletterService newsletter;

    public NewsletterController(NewsletterService newsletter) {
        this.newsletter = newsletter;
    }

    @PostMapping("/api/newsletter")
    public NewsletterService.SubscriberDto subscribe(@Valid @RequestBody SubscribeRequest request) {
        return newsletter.subscribe(request.email());
    }

    @GetMapping("/api/newsletter/me")
    public Map<String, Boolean> me(@AuthenticationPrincipal AuthUserPrincipal principal) {
        return Map.of("subscribed", newsletter.isSubscribed(principal.user().email()));
    }

    @DeleteMapping("/api/newsletter/me")
    public Map<String, Boolean> unsubscribeMe(@AuthenticationPrincipal AuthUserPrincipal principal) {
        newsletter.unsubscribe(principal.user().email());
        return Map.of("ok", true);
    }

    @GetMapping("/api/admin/newsletter")
    @PreAuthorize("hasRole('ADMIN')")
    public List<NewsletterService.SubscriberDto> list() {
        return newsletter.list();
    }

    @GetMapping(value = "/api/admin/newsletter.csv", produces = "text/csv;charset=UTF-8")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> csv() {
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"newsletter.csv\"")
                .contentType(new MediaType("text", "csv"))
                .body(newsletter.exportCsv());
    }

    @DeleteMapping("/api/admin/newsletter/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Boolean> delete(@PathVariable UUID id) {
        newsletter.delete(id);
        return Map.of("ok", true);
    }
}
