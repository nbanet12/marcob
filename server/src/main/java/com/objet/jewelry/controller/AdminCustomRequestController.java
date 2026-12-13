package com.objet.jewelry.controller;

import com.objet.jewelry.service.CustomRequestService;
import com.objet.jewelry.support.AdminCustomRequestUpdateRequest;
import com.objet.jewelry.support.CreateCustomRequestRequest;
import com.objet.jewelry.support.CustomRequestDto;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import java.util.List;
import java.util.UUID;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/custom-requests")
@PreAuthorize("hasRole('ADMIN')")
public class AdminCustomRequestController {

    public record AdminCustomCreate(
            UUID userId,
            String email,
            @NotBlank String title,
            @NotBlank String description
    ) {
    }

    private final CustomRequestService customRequestService;

    public AdminCustomRequestController(CustomRequestService customRequestService) {
        this.customRequestService = customRequestService;
    }

    @GetMapping
    public List<CustomRequestDto> list() {
        return customRequestService.listForAdmin();
    }

    @PostMapping
    public CustomRequestDto create(@Valid @RequestBody AdminCustomCreate body) {
        return customRequestService.createForAdmin(body.userId(), body.email(), new CreateCustomRequestRequest(body.title(), body.description()));
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable UUID id) {
        customRequestService.deleteForAdmin(id);
    }

    @PatchMapping("/{id}")
    public CustomRequestDto update(@PathVariable UUID id, @RequestBody AdminCustomRequestUpdateRequest request) {
        return customRequestService.updateForAdmin(id, request);
    }
}
