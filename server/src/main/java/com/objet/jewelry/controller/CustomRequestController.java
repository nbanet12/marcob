package com.objet.jewelry.controller;

import com.objet.jewelry.auth.AuthUserPrincipal;
import com.objet.jewelry.service.CustomRequestService;
import com.objet.jewelry.support.CreateCustomRequestRequest;
import com.objet.jewelry.support.CustomRequestDto;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/custom-requests")
public class CustomRequestController {

    private final CustomRequestService customRequestService;

    public CustomRequestController(CustomRequestService customRequestService) {
        this.customRequestService = customRequestService;
    }

    @PostMapping
    public CustomRequestDto create(@AuthenticationPrincipal AuthUserPrincipal principal, @Valid @RequestBody CreateCustomRequestRequest request) {
        return customRequestService.create(principal.id(), request);
    }

    @GetMapping
    public List<CustomRequestDto> list(@AuthenticationPrincipal AuthUserPrincipal principal) {
        return customRequestService.listForUser(principal.id());
    }
}
