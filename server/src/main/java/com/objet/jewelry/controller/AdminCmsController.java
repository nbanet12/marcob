package com.objet.jewelry.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.objet.jewelry.cms.SiteContentService;
import com.objet.jewelry.service.DashboardService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminCmsController {

    private final SiteContentService siteContent;
    private final DashboardService dashboard;

    public AdminCmsController(SiteContentService siteContent, DashboardService dashboard) {
        this.siteContent = siteContent;
        this.dashboard = dashboard;
    }

    @GetMapping("/dashboard")
    public DashboardService.DashboardDto dashboard() {
        return dashboard.snapshot();
    }

    @GetMapping("/content/{id}")
    public Object getContent(@PathVariable String id) {
        return siteContent.get(id);
    }

    @PutMapping("/content/{id}")
    public Object putContent(@PathVariable String id, @RequestBody JsonNode body) {
        return siteContent.put(id, body);
    }
}
