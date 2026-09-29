package com.objet.jewelry.catalog;

import java.sql.Connection;
import java.sql.DatabaseMetaData;
import java.sql.ResultSet;
import java.util.Locale;
import javax.sql.DataSource;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/** Existing product rows stay off until an admin turns engraving on. */
@Component
@Order(3)
public class EngravingSchemaPatch implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(EngravingSchemaPatch.class);

    private final DataSource dataSource;
    private final JdbcTemplate jdbc;

    public EngravingSchemaPatch(DataSource dataSource, JdbcTemplate jdbc) {
        this.dataSource = dataSource;
        this.jdbc = jdbc;
    }

    @Override
    public void run(ApplicationArguments args) {
        try (Connection connection = dataSource.getConnection()) {
            if (columnExists(connection, "products", "engraving_enabled")) {
                return;
            }
            String product = connection.getMetaData().getDatabaseProductName().toLowerCase(Locale.ROOT);
            String ddl = product.contains("mysql") || product.contains("mariadb")
                    ? "ALTER TABLE products ADD COLUMN engraving_enabled BOOLEAN NOT NULL DEFAULT FALSE"
                    : "ALTER TABLE products ADD COLUMN engraving_enabled BOOLEAN NOT NULL DEFAULT FALSE";
            jdbc.execute(ddl);
            log.info("added products.engraving_enabled default false");
        } catch (Exception ex) {
            log.warn("engraving schema patch skipped: {}", ex.getMessage());
        }
    }

    private static boolean columnExists(Connection connection, String table, String column) throws Exception {
        DatabaseMetaData meta = connection.getMetaData();
        try (ResultSet rs = meta.getColumns(connection.getCatalog(), null, table, column)) {
            if (rs.next()) {
                return true;
            }
        }
        try (ResultSet rs = meta.getColumns(connection.getCatalog(), null, table.toUpperCase(Locale.ROOT), column.toUpperCase(Locale.ROOT))) {
            return rs.next();
        }
    }
}
