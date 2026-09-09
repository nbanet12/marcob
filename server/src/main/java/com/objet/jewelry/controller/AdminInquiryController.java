package com.objet.jewelry.controller;

import com.objet.jewelry.service.InquiryService;
import com.objet.jewelry.support.AdminInquiryUpdateRequest;
import com.objet.jewelry.support.InquiryDto;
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
@RequestMapping("/api/admin/inquiries")
@PreAuthorize("hasRole('ADMIN')")
public class AdminInquiryController {

    private final InquiryService inquiryService;

    public AdminInquiryController(InquiryService inquiryService) {
        this.inquiryService = inquiryService;
    }

    @GetMapping
    public List<InquiryDto> list() {
        return inquiryService.listForAdmin();
    }

    @PatchMapping("/{id}")
    public InquiryDto update(@PathVariable UUID id, @RequestBody AdminInquiryUpdateRequest request) {
        return inquiryService.updateForAdmin(id, request);
    }
}
