package com.objet.jewelry.service;

import com.objet.jewelry.cms.SiteContentService;
import com.objet.jewelry.auth.AppUser;
import com.objet.jewelry.auth.AppUserRepository;
import com.objet.jewelry.support.AdminCustomRequestUpdateRequest;
import com.objet.jewelry.support.CreateCustomRequestRequest;
import com.objet.jewelry.support.CustomRequestDto;
import com.objet.jewelry.support.CustomRequestEntity;
import com.objet.jewelry.support.CustomRequestRepository;
import com.objet.jewelry.support.CustomRequestStatus;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CustomRequestService {

    private final CustomRequestRepository repository;
    private final AppUserRepository users;
    private final SiteContentService siteContent;

    public CustomRequestService(CustomRequestRepository repository, AppUserRepository users, SiteContentService siteContent) {
        this.repository = repository;
        this.users = users;
        this.siteContent = siteContent;
    }

    @Transactional
    public CustomRequestDto create(UUID userId, CreateCustomRequestRequest request) {
        siteContent.requireCustomPageEnabled();
        CustomRequestEntity entity = new CustomRequestEntity(userId, request.title(), request.description());
        repository.save(entity);
        return toDto(entity, false);
    }

    @Transactional
    public List<CustomRequestDto> listForUser(UUID userId) {
        siteContent.requireCustomPageEnabled();
        return repository.findAllByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(entity -> toDto(entity, false))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CustomRequestDto> listForUserAdmin(UUID userId) {
        return repository.findAllByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(entity -> toDto(entity, true))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CustomRequestDto> listForAdmin() {
        return repository.findAllByOrderByCreatedAtDesc().stream()
                .map(entity -> toDto(entity, true))
                .toList();
    }

    @Transactional
    public CustomRequestDto createForAdmin(UUID userId, String email, CreateCustomRequestRequest request) {
        UUID memberId = resolveMember(userId, email);
        CustomRequestEntity entity = new CustomRequestEntity(memberId, request.title(), request.description());
        repository.save(entity);
        return toDto(entity, true);
    }

    private UUID resolveMember(UUID userId, String email) {
        if (userId != null) {
            if (users.findById(userId).isEmpty()) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "회원을 찾을 수 없습니다.");
            }
            return userId;
        }
        String trimmed = email == null ? "" : email.trim();
        if (trimmed.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "회원 이메일을 입력해 주세요.");
        }
        return users.findByEmailIgnoreCase(trimmed)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "회원을 찾을 수 없습니다."))
                .getId();
    }

    @Transactional
    public void deleteForAdmin(UUID id) {
        if (!repository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "요청을 찾을 수 없습니다.");
        }
        repository.deleteById(id);
    }

    @Transactional
    public CustomRequestDto updateForAdmin(UUID id, AdminCustomRequestUpdateRequest request) {
        CustomRequestEntity entity = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "요청을 찾을 수 없습니다."));

        if (request.status() != null && !request.status().isBlank()) {
            try {
                entity.setStatus(CustomRequestStatus.valueOf(request.status().trim().toUpperCase(Locale.ROOT)));
            } catch (IllegalArgumentException ex) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "잘못된 상태입니다: " + request.status());
            }
        }
        if (request.adminNote() != null) {
            entity.setAdminNote(request.adminNote());
        }
        if (request.quoteAmount() != null) {
            entity.setQuoteAmount(request.quoteAmount() > 0 ? request.quoteAmount() : null);
        }
        if (request.etaNote() != null) {
            String eta = request.etaNote().trim();
            entity.setEtaNote(eta.isEmpty() ? null : eta);
        }
        entity.touch();
        repository.save(entity);
        return toDto(entity, true);
    }

    private CustomRequestDto toDto(CustomRequestEntity entity, boolean includeInternal) {
        AppUser user = users.findById(entity.getUserId()).orElse(null);
        return CustomRequestDto.from(entity, user, includeInternal);
    }
}
