package com.objet.jewelry.controller;

import com.objet.jewelry.service.CustomRequestService;
import com.objet.jewelry.support.AdminCustomRequestUpdateRequest;
import com.objet.jewelry.support.CustomRequestDto;
import java.util.List;
import java.util.UUID;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/custom-requests")
@PreAuthorize("hasRole('ADMIN')")
public class AdminCustomRequestController {

    private final CustomRequestService customRequestService;

    public AdminCustomRequestController(CustomRequestService customRequestService) {
        this.customRequestService = customRequestService;
    }

    @GetMapping
    public List<CustomRequestDto> list() {
        return customRequestService.listForAdmin();
    }

    @PatchMapping("/{id}")
    public CustomRequestDto update(@PathVariable UUID id, @RequestBody AdminCustomRequestUpdateRequest request) {
        return customRequestService.updateForAdmin(id, request);
    }
}
