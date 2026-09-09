package com.objet.jewelry.controller;

import com.objet.jewelry.auth.AuthUserPrincipal;
import com.objet.jewelry.service.InquiryService;
import com.objet.jewelry.support.CreateInquiryRequest;
import com.objet.jewelry.support.InquiryDto;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/inquiries")
public class InquiryController {

    private final InquiryService inquiryService;

    public InquiryController(InquiryService inquiryService) {
        this.inquiryService = inquiryService;
    }

    @PostMapping
    public InquiryDto create(@AuthenticationPrincipal AuthUserPrincipal principal, @Valid @RequestBody CreateInquiryRequest request) {
        return inquiryService.create(principal.id(), request);
    }

    @GetMapping
    public List<InquiryDto> list(@AuthenticationPrincipal AuthUserPrincipal principal) {
        return inquiryService.listForUser(principal.id());
    }
}
