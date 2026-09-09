package com.objet.jewelry.config;

import javax.sql.DataSource;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

@Component
public class DataSourceStartupLogger {

    private static final Logger log = LoggerFactory.getLogger(DataSourceStartupLogger.class);

    private final DataSource dataSource;
    private final Environment environment;

    public DataSourceStartupLogger(DataSource dataSource, Environment environment) {
        this.dataSource = dataSource;
        this.environment = environment;
    }

    private static String describeDatasource(String jdbcUrl) {
        if (jdbcUrl.contains(":h2:")) {
            return "H2 (in-memory)";
        }
        if (jdbcUrl.contains(":mysql:")) {
            return "MySQL (AWS RDS)";
        }
        if (jdbcUrl.contains(":postgresql:")) {
            return "PostgreSQL";
        }
        return "JDBC";
    }

    @EventListener(ApplicationReadyEvent.class)
    public void logReady() {
        var profiles = String.join(",", environment.getActiveProfiles());
        var jdbcUrl = environment.getProperty("spring.datasource.url", "");
        var dbKind = describeDatasource(jdbcUrl);
        try (var conn = dataSource.getConnection()) {
            log.info("Database connected: {} (profiles={})", dbKind, profiles.isEmpty() ? "default" : profiles);
        } catch (Exception ex) {
            log.error(
                    "Database connection failed. Check SPRING_DATASOURCE_URL / USERNAME / PASSWORD "
                            + "and that this host can reach AWS RDS (security group, 3306). "
                            + "Local API without RDS: spring.profiles.active=local",
                    ex
            );
        }
    }
}
