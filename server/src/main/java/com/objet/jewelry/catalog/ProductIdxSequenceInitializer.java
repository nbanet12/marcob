package com.objet.jewelry.catalog;

import java.sql.Connection;
import java.util.Locale;
import javax.sql.DataSource;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * {@code products.idx}는 PK가 아니라 INSERT 시 DB가 채운다.
 * H2는 시퀀스 기본값, MySQL은 AUTO_INCREMENT가 필요하다.
 */
@Component
@Order(1)
public class ProductIdxSequenceInitializer implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(ProductIdxSequenceInitializer.class);

    private final DataSource dataSource;
    private final JdbcTemplate jdbc;

    public ProductIdxSequenceInitializer(DataSource dataSource, JdbcTemplate jdbc) {
        this.dataSource = dataSource;
        this.jdbc = jdbc;
    }

    @Override
    public void run(ApplicationArguments args) throws Exception {
        String productName;
        try (Connection connection = dataSource.getConnection()) {
            productName = connection.getMetaData().getDatabaseProductName();
        }
        if (productName == null) {
            return;
        }
        String normalized = productName.toLowerCase(Locale.ROOT);
        if ("h2".equals(normalized)) {
            jdbc.execute("create sequence if not exists products_idx_seq start with 1 increment by 1");
            jdbc.execute("alter table products alter column idx set default next value for products_idx_seq");
            log.info("H2 products.idx sequence default is ready");
            return;
        }
        if (normalized.contains("mysql") || normalized.contains("mariadb")) {
            ensureMysqlIdxAutoIncrement();
        }
    }

    private void ensureMysqlIdxAutoIncrement() {
        Integer exists = jdbc.queryForObject(
                """
                select count(*) from information_schema.columns
                where table_schema = database() and table_name = 'products' and column_name = 'idx'
                """,
                Integer.class
        );
        if (exists == null || exists == 0) {
            return;
        }
        String extra = jdbc.queryForObject(
                """
                select extra from information_schema.columns
                where table_schema = database() and table_name = 'products' and column_name = 'idx'
                """,
                String.class
        );
        if (extra != null && extra.toLowerCase(Locale.ROOT).contains("auto_increment")) {
            return;
        }
        jdbc.execute("alter table products modify column idx bigint not null auto_increment");
        log.info("MySQL products.idx AUTO_INCREMENT is ready");
    }
}
