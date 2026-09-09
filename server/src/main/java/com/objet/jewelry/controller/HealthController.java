package com.objet.jewelry.controller;

import java.sql.Connection;
import java.util.LinkedHashMap;
import java.util.Map;
import javax.sql.DataSource;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HealthController {

    private final DataSource dataSource;

    public HealthController(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    @GetMapping("/api/health")
    public Map<String, String> health() {
        Map<String, String> body = new LinkedHashMap<>();
        body.put("status", "ok");
        body.put("service", "jewelry-server");
        try (Connection conn = dataSource.getConnection()) {
            var meta = conn.getMetaData();
            body.put("database", meta.getDatabaseProductName());
            body.put("databaseVersion", meta.getDatabaseProductVersion());
            body.put("catalog", conn.getCatalog() == null ? "" : conn.getCatalog());
        } catch (Exception ex) {
            body.put("status", "error");
            body.put("database", "unreachable");
        }
        return body;
    }
}
