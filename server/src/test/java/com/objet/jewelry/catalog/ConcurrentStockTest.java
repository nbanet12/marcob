package com.objet.jewelry.catalog;

import static org.junit.jupiter.api.Assertions.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.server.ResponseStatusException;

@DataJpaTest(properties = "spring.jpa.show-sql=false")
@Transactional(propagation = Propagation.NOT_SUPPORTED)
class ConcurrentStockTest {
    @Autowired ProductRepository products;
    @Autowired PlatformTransactionManager transactionManager;
    @Autowired JdbcTemplate jdbc;

    @Test void onlyOneOfEightConcurrentTransactionsCanReserveLastPiece() throws Exception {
        jdbc.execute("create sequence if not exists test_product_idx start with 9000");
        jdbc.execute("alter table products alter column idx set default next value for test_product_idx");
        var tx = new TransactionTemplate(transactionManager);
        String id = UUID.randomUUID().toString();
        tx.executeWithoutResult(status -> {
            var product = ProductEntity.create(id);
            product.setName("Last piece"); product.setRef("LAST"); product.setTone("bone");
            product.setKind("ring"); product.setCat("Rings"); product.setMat("Silver"); product.setEdition("");
            product.setSizes(List.of(new ProductSizeEmbeddable("One", 1)));
            products.saveAndFlush(product);
        });
        var start = new CountDownLatch(1);
        var accepted = new AtomicInteger();
        var rejected = new AtomicInteger();
        var executor = Executors.newFixedThreadPool(8);
        List<Future<?>> futures = new ArrayList<>();
        try {
            for (int i = 0; i < 8; i++) futures.add(executor.submit(() -> {
                try { start.await(); } catch (InterruptedException ex) { throw new RuntimeException(ex); }
                try {
                    tx.executeWithoutResult(status -> {
                        var product = products.lockById(id).orElseThrow();
                        ProductPurchaseRules.requireStock(product, "One", 1);
                        var size = product.getSizes().get(0);
                        size.setQuantity(size.getQuantity() - 1);
                        products.saveAndFlush(product);
                    });
                    accepted.incrementAndGet();
                } catch (ResponseStatusException ex) { rejected.incrementAndGet(); }
            }));
            start.countDown();
            for (Future<?> future : futures) future.get(10, TimeUnit.SECONDS);
            assertEquals(1, accepted.get());
            assertEquals(7, rejected.get());
            int remaining = tx.execute(status -> products.findById(id).orElseThrow().getSizes().get(0).getQuantity());
            assertEquals(0, remaining);
        } finally {
            executor.shutdownNow();
            tx.executeWithoutResult(status -> products.deleteById(id));
        }
    }
}
