package com.objet.jewelry.shop;

import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

@Component
public class OrderLookupLimiter {

    private static final int LIMIT = 20;
    private static final long WINDOW_SECONDS = 600;

    private final Map<String, Deque<Long>> hits = new ConcurrentHashMap<>();

    public void check(String ip) {
        String key = (ip == null || ip.isBlank()) ? "unknown" : ip.trim();
        long now = Instant.now().getEpochSecond();
        long cutoff = now - WINDOW_SECONDS;
        Deque<Long> times = hits.computeIfAbsent(key, ignored -> new ArrayDeque<>());
        synchronized (times) {
            while (!times.isEmpty() && times.peekFirst() < cutoff) {
                times.removeFirst();
            }
            if (times.size() >= LIMIT) {
                throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "주문 조회를 잠시 후 다시 시도해 주세요.");
            }
            times.addLast(now);
        }
    }
}
