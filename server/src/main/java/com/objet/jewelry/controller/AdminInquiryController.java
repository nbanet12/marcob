package com.objet.jewelry.controller;

import com.objet.jewelry.service.InquiryService;
import com.objet.jewelry.support.AdminInquiryUpdateRequest;
import com.objet.jewelry.support.CreateInquiryRequest;
import com.objet.jewelry.support.InquiryDto;
import com.objet.jewelry.support.InquiryType;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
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
@RequestMapping("/api/admin/inquiries")
@PreAuthorize("hasRole('ADMIN')")
public class AdminInquiryController {

    public record AdminInquiryCreate(
            UUID userId,
            String email,
            @NotNull InquiryType type,
            Long productIdx,
            UUID orderId,
            @NotBlank String subject,
            @NotBlank String body
    ) {
    }

    private final InquiryService inquiryService;

    public AdminInquiryController(InquiryService inquiryService) {
        this.inquiryService = inquiryService;
    }

    @GetMapping
    public List<InquiryDto> list() {
        return inquiryService.listForAdmin();
    }

    @PostMapping
    public InquiryDto create(@Valid @RequestBody AdminInquiryCreate body) {
        return inquiryService.createForAdmin(body.userId(), body.email(), new CreateInquiryRequest(
                body.type(), body.productIdx(), body.orderId(), body.subject(), body.body()
        ));
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable UUID id) {
        inquiryService.deleteForAdmin(id);
    }

    @PatchMapping("/{id}")
    public InquiryDto update(@PathVariable UUID id, @RequestBody AdminInquiryUpdateRequest request) {
        return inquiryService.updateForAdmin(id, request);
    }
}
