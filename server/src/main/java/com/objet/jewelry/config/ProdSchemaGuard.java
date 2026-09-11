package com.objet.jewelry.config;

import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

@Component
@Profile("prod")
public class ProdSchemaGuard {

    private static final Logger log = LoggerFactory.getLogger(ProdSchemaGuard.class);

    @Value("${spring.jpa.hibernate.ddl-auto:update}")
    private String ddlAuto;

    @PostConstruct
    void warnIfMutable() {
        if (ddlAuto == null) {
            return;
        }
        String mode = ddlAuto.trim().toLowerCase();
        if ("validate".equals(mode) || "none".equals(mode)) {
            return;
        }
        log.warn(
                "prod ddl-auto={} — RDS 백업을 확인한 뒤 SPRING_JPA_HIBERNATE_DDL_AUTO=validate 로 고정하세요. 절차: docs/infra.md",
                ddlAuto
        );
    }
}
