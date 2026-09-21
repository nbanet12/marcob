package com.objet.jewelry.order;

import static org.junit.jupiter.api.Assertions.*;
import java.util.List;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicReference;
import java.util.ArrayList;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

class PurchaseAdmissionQueueTest {
    private static void waitUntilQueued(PurchaseAdmissionQueue queue, Thread thread) throws Exception {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(3);
        while (!queue.isWaiting(thread) && System.nanoTime() < deadline) Thread.sleep(1);
        assertTrue(queue.isWaiting(thread), "worker must enter fair lock queue");
    }
    @Test void processesEstablishedWaitersInFifoOrderAndReleasesAfterFailure() throws Exception {
        var queue = new PurchaseAdmissionQueue(8, 5_000);
        var inside = new CountDownLatch(1);
        var release = new CountDownLatch(1);
        var results = new CopyOnWriteArrayList<Integer>();
        var failure = new AtomicReference<Throwable>();
        Thread holder = new Thread(() -> queue.execute(() -> {
            inside.countDown();
            try { release.await(4, TimeUnit.SECONDS); } catch (InterruptedException ex) { throw new RuntimeException(ex); }
            return null;
        }));
        List<Thread> workers = new ArrayList<>();
        holder.start();
        assertTrue(inside.await(2, TimeUnit.SECONDS));
        try {
            for (int i = 0; i < 4; i++) {
                int value = i;
                Thread worker = new Thread(() -> {
                    try { queue.execute(() -> { results.add(value); return null; }); }
                    catch (Throwable ex) { failure.set(ex); }
                });
                workers.add(worker); worker.start(); waitUntilQueued(queue, worker);
            }
        } finally { release.countDown(); }
        holder.join(5_000);
        for (Thread worker : workers) worker.join(5_000);
        assertNull(failure.get());
        assertEquals(List.of(0, 1, 2, 3), results);
        assertThrows(IllegalStateException.class, () -> queue.execute(() -> { throw new IllegalStateException(); }));
        assertEquals("next", queue.execute(() -> "next"));
    }
    @Test void rejectsFullQueueAndTimesOutWithoutRunningRejectedWork() throws Exception {
        for (var queue : List.of(new PurchaseAdmissionQueue(1, 1000), new PurchaseAdmissionQueue(2, 30))) {
            var inside = new CountDownLatch(1);
            var release = new CountDownLatch(1);
            Thread holder = new Thread(() -> queue.execute(() -> {
                inside.countDown();
                try { release.await(3, TimeUnit.SECONDS); } catch (InterruptedException ex) { throw new RuntimeException(ex); }
                return null;
            }));
            holder.start(); assertTrue(inside.await(2, TimeUnit.SECONDS));
            try {
                var error = assertThrows(ResponseStatusException.class, () -> queue.execute(() -> fail("rejected task must not run")));
                assertEquals(HttpStatus.TOO_MANY_REQUESTS, error.getStatusCode());
            } finally { release.countDown(); holder.join(3_000); }
            assertEquals(1, queue.execute(() -> 1));
        }
    }
}
