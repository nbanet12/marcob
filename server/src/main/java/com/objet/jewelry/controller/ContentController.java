package com.objet.jewelry.controller;

import com.objet.jewelry.cms.SiteContentService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/content")
public class ContentController {

    private final SiteContentService siteContent;

    public ContentController(SiteContentService siteContent) {
        this.siteContent = siteContent;
    }

    @GetMapping("/{id}")
    public Object get(@PathVariable String id) {
        return siteContent.get(id);
    }
}
