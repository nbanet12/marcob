package com.objet.jewelry.controller;

import com.objet.jewelry.catalog.CollectionEntity;
import com.objet.jewelry.catalog.CollectionRepository;
import com.objet.jewelry.catalog.ProductEntity;
import com.objet.jewelry.catalog.ProductRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class SitemapController {

    private final ProductRepository products;
    private final CollectionRepository collections;
    private final String publicOrigin;

    public SitemapController(
            ProductRepository products,
            CollectionRepository collections,
            @Value("${app.public-origin}") String publicOrigin
    ) {
        this.products = products;
        this.collections = collections;
        this.publicOrigin = publicOrigin.replaceAll("/$", "");
    }

    @GetMapping(value = "/api/sitemap.xml", produces = MediaType.APPLICATION_XML_VALUE)
    public String sitemap() {
        StringBuilder xml = new StringBuilder();
        xml.append("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n");
        xml.append("<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n");
        loc(xml, "/", "1.0");
        loc(xml, "/shop", "0.9");
        loc(xml, "/collections", "0.8");
        loc(xml, "/story", "0.7");
        loc(xml, "/silver", "0.6");
        loc(xml, "/recommend", "0.6");
        loc(xml, "/terms", "0.4");
        loc(xml, "/privacy", "0.4");
        loc(xml, "/shipping-returns", "0.5");
        loc(xml, "/care", "0.5");
        for (ProductEntity p : products.findAllByVisibleTrueOrderBySortOrderAscNameAsc()) {
            if (p.isAdminOnly()) continue;
            if (p.getIdx() != null && (p.isPublishedNow() || p.isShowBeforeOpen())) {
                loc(xml, "/shop/" + p.getIdx(), "0.8");
            }
        }
        for (CollectionEntity c : collections.findAllByVisibleTrueOrderBySortOrderAscYearDescNAsc()) {
            loc(xml, "/collections/" + java.net.URLEncoder.encode(c.getId(), java.nio.charset.StandardCharsets.UTF_8).replace("+", "%20"), "0.7");
        }
        xml.append("</urlset>\n");
        return xml.toString();
    }

    @GetMapping(value = "/api/robots.txt", produces = MediaType.TEXT_PLAIN_VALUE)
    public String robots() {
        return """
                User-agent: *
                Allow: /
                Disallow: /api/
                Disallow: /auth/
                Disallow: /admin
                Disallow: /test
                Disallow: /account
                Disallow: /checkout
                Disallow: /cart
                Disallow: /login
                Disallow: /signup
                Disallow: /orders
                Disallow: /wishlist
                Disallow: /inquiry
                Disallow: /custom

                Sitemap: %s/sitemap.xml
                """.formatted(publicOrigin);
    }

    private void loc(StringBuilder xml, String path, String priority) {
        xml.append("  <url><loc>")
                .append(escape(publicOrigin))
                .append(escape(path))
                .append("</loc><priority>")
                .append(priority)
                .append("</priority></url>\n");
    }

    private static String escape(String s) {
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
    }
}
