package com.objet.jewelry.order;

import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.locks.ReentrantLock;
import java.util.function.Supplier;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

/** Bounded, fair admission per API process. Database locks remain the stock authority. */
@Component
public class PurchaseAdmissionQueue {
    private final ReentrantLock gate = new ReentrantLock(true);
    private final AtomicInteger admitted = new AtomicInteger();
    private final int capacity;
    private final long timeoutMillis;

    public PurchaseAdmissionQueue() { this(64, 10_000); }
    PurchaseAdmissionQueue(int capacity, long timeoutMillis) {
        this.capacity = capacity;
        this.timeoutMillis = timeoutMillis;
    }

    // Must wrap a proxied transactional service call: no database connection is held while waiting.
    public <T> T execute(Supplier<T> purchase) {
        if (admitted.incrementAndGet() > capacity) {
            admitted.decrementAndGet();
            throw busy();
        }
        boolean locked = false;
        try {
            // Timed tryLock honors fairness; untimed tryLock would allow queue-jumping.
            locked = gate.tryLock(timeoutMillis, TimeUnit.MILLISECONDS);
            if (!locked) throw busy();
            return purchase.get();
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw busy();
        } finally {
            if (locked) gate.unlock();
            admitted.decrementAndGet();
        }
    }

    private ResponseStatusException busy() {
        return new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "구매 요청이 많습니다. 잠시 후 다시 시도해 주세요.");
    }
    boolean isWaiting(Thread thread) { return gate.hasQueuedThread(thread); }
}
