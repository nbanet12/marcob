package com.objet.jewelry.cms;

import com.objet.jewelry.support.CsvEscaper;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class NewsletterService {

    public record SubscriberDto(UUID id, String email, Instant createdAt) {
        static SubscriberDto from(NewsletterSubscriberEntity e) {
            return new SubscriberDto(e.getId(), e.getEmail(), e.getCreatedAt());
        }
    }

    private final NewsletterRepository repository;

    public NewsletterService(NewsletterRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public SubscriberDto subscribe(String email) {
        String normalized = email == null ? "" : email.trim().toLowerCase();
        if (normalized.isBlank() || !normalized.contains("@")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "유효한 이메일을 입력하세요.");
        }
        return repository.findByEmailIgnoreCase(normalized)
                .map(SubscriberDto::from)
                .orElseGet(() -> SubscriberDto.from(repository.save(new NewsletterSubscriberEntity(normalized))));
    }

    @Transactional(readOnly = true)
    public List<SubscriberDto> list() {
        return repository.findAll().stream()
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .map(SubscriberDto::from)
                .toList();
    }

    @Transactional
    public void delete(UUID id) {
        if (!repository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "구독자를 찾을 수 없습니다.");
        }
        repository.deleteById(id);
    }

    public long count() {
        return repository.count();
    }

    @Transactional(readOnly = true)
    public boolean isSubscribed(String email) {
        String normalized = email == null ? "" : email.trim().toLowerCase();
        if (normalized.isBlank()) {
            return false;
        }
        return repository.existsByEmailIgnoreCase(normalized);
    }

    @Transactional
    public void unsubscribe(String email) {
        String normalized = email == null ? "" : email.trim().toLowerCase();
        repository.findByEmailIgnoreCase(normalized).ifPresent(repository::delete);
    }

    @Transactional(readOnly = true)
    public String exportCsv() {
        StringBuilder csv = new StringBuilder();
        csv.append('\uFEFF');
        csv.append("email,createdAt\n");
        for (SubscriberDto row : list()) {
            csv.append(CsvEscaper.field(row.email()))
                    .append(',')
                    .append(CsvEscaper.field(row.createdAt() == null ? "" : row.createdAt().toString()))
                    .append('\n');
        }
        return csv.toString();
    }
}
