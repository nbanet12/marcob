package com.objet.jewelry.shop;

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

@Component
@Order(2)
public class GuestCheckoutSchemaPatch implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(GuestCheckoutSchemaPatch.class);

    private final DataSource dataSource;
    private final JdbcTemplate jdbc;

    public GuestCheckoutSchemaPatch(DataSource dataSource, JdbcTemplate jdbc) {
        this.dataSource = dataSource;
        this.jdbc = jdbc;
    }

    @Override
    public void run(ApplicationArguments args) {
        try (Connection connection = dataSource.getConnection()) {
            String product = connection.getMetaData().getDatabaseProductName();
            addColumn(connection, "cart_items", "guest_key", "VARCHAR(64)");
            addColumn(connection, "orders", "guest_key", "VARCHAR(64)");
            dropNotNull(connection, product, "cart_items", "user_id");
            dropNotNull(connection, product, "orders", "user_id");
        } catch (Exception ex) {
            log.warn("guest checkout schema patch skipped: {}", ex.getMessage());
        }
    }

    private void addColumn(Connection connection, String table, String column, String type) throws Exception {
        if (columnExists(connection, table, column)) {
            return;
        }
        jdbc.execute("ALTER TABLE " + table + " ADD COLUMN " + column + " " + type + " NULL");
        log.info("added {}.{}", table, column);
    }

    private void dropNotNull(Connection connection, String product, String table, String column) throws Exception {
        ColumnSpec spec = columnSpec(connection, table, column);
        if (spec == null || spec.nullable) {
            return;
        }
        String db = product == null ? "" : product.toLowerCase(Locale.ROOT);
        if (db.contains("mysql") || db.contains("mariadb")) {
            jdbc.execute("ALTER TABLE " + table + " MODIFY " + column + " " + spec.mysqlType() + " NULL");
        } else {
            jdbc.execute("ALTER TABLE " + table + " ALTER COLUMN " + column + " DROP NOT NULL");
        }
        log.info("dropped not-null {}.{}", table, column);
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

    private static ColumnSpec columnSpec(Connection connection, String table, String column) throws Exception {
        DatabaseMetaData meta = connection.getMetaData();
        ColumnSpec spec = readSpec(meta, connection.getCatalog(), table, column);
        if (spec != null) {
            return spec;
        }
        return readSpec(meta, connection.getCatalog(), table.toUpperCase(Locale.ROOT), column.toUpperCase(Locale.ROOT));
    }

    private static ColumnSpec readSpec(DatabaseMetaData meta, String catalog, String table, String column) throws Exception {
        try (ResultSet rs = meta.getColumns(catalog, null, table, column)) {
            if (!rs.next()) {
                return null;
            }
            String type = rs.getString("TYPE_NAME");
            int size = rs.getInt("COLUMN_SIZE");
            boolean nullable = rs.getInt("NULLABLE") == DatabaseMetaData.columnNullable;
            return new ColumnSpec(type, size, nullable);
        }
    }

    private record ColumnSpec(String typeName, int size, boolean nullable) {
        String mysqlType() {
            String type = typeName == null ? "CHAR(36)" : typeName.toUpperCase(Locale.ROOT);
            if (type.contains("BINARY") || type.contains("CHAR") || type.contains("VARCHAR")) {
                return type.contains("(") || size <= 0 ? type : type + "(" + size + ")";
            }
            return type;
        }
    }
}
