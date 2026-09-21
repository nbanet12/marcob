package com.objet.jewelry.admin;

import jakarta.annotation.PreDestroy;
import java.io.IOException;
import java.time.Instant;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

/** Invalidation only: private customer/order data is fetched through the existing secured APIs. */
@Service
public class AdminEventService {
    private final Set<SseEmitter> clients = ConcurrentHashMap.newKeySet();
    private final AtomicLong revision = new AtomicLong();
    private final ScheduledExecutorService heartbeat = Executors.newSingleThreadScheduledExecutor(task -> {
        Thread thread = new Thread(task, "admin-sse-heartbeat");
        thread.setDaemon(true);
        return thread;
    });

    public AdminEventService() {
        heartbeat.scheduleAtFixedRate(() -> clients.forEach(client -> send(client, "heartbeat", Map.of())),
                20, 20, TimeUnit.SECONDS);
    }

    public SseEmitter subscribe() {
        // Reconnect periodically, rechecking both token expiry and the current admin role.
        return subscribe(new SseEmitter(TimeUnit.MINUTES.toMillis(5)));
    }

    SseEmitter subscribe(SseEmitter emitter) {
        clients.add(emitter);
        emitter.onCompletion(() -> clients.remove(emitter));
        emitter.onTimeout(() -> { clients.remove(emitter); emitter.complete(); });
        emitter.onError(error -> clients.remove(emitter));
        send(emitter, "ready", Map.of("revision", revision.get()));
        return emitter;
    }

    public void publishAfterCommit(String topic) {
        if (TransactionSynchronizationManager.isActualTransactionActive()
                && TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override public void afterCommit() { broadcast(topic); }
            });
        } else {
            broadcast(topic);
        }
    }

    private void broadcast(String topic) {
        Map<String, Object> payload = Map.of("revision", revision.incrementAndGet(),
                "topic", topic, "at", Instant.now().toString());
        clients.forEach(client -> send(client, "change", payload));
    }

    private void send(SseEmitter client, String event, Object payload) {
        try {
            client.send(SseEmitter.event().name(event).data(payload));
        } catch (IOException | IllegalStateException ex) {
            clients.remove(client);
            client.complete();
        }
    }

    @PreDestroy
    public void close() {
        heartbeat.shutdownNow();
        clients.forEach(SseEmitter::complete);
        clients.clear();
    }
}
