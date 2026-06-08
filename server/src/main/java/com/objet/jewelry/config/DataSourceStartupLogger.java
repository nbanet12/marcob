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

    @EventListener(ApplicationReadyEvent.class)
    public void logReady() {
        var profiles = String.join(",", environment.getActiveProfiles());
        var jdbcUrl = environment.getProperty("spring.datasource.url", "");
        var dbKind = jdbcUrl.contains(":h2:") ? "H2 (in-memory)" : "PostgreSQL (Supabase)";
        try (var conn = dataSource.getConnection()) {
            log.info("Database connected: {} (profiles={})", dbKind, profiles.isEmpty() ? "default" : profiles);
        } catch (Exception ex) {
            log.error(
                    "Database connection failed. Direct: SUPABASE_DB_USER=postgres, host db.<ref>.supabase.co:5432. "
                            + "Pooler: user=postgres.<ref>, port 6543, URL from Supabase Dashboard. "
                            + "Or set USE_LOCAL_DB=true in .env for in-memory H2.",
                    ex
            );
        }
    }
}
