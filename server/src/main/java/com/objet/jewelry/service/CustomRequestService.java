package com.objet.jewelry.service;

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

    public CustomRequestService(CustomRequestRepository repository, AppUserRepository users) {
        this.repository = repository;
        this.users = users;
    }

    @Transactional
    public CustomRequestDto create(UUID userId, CreateCustomRequestRequest request) {
        CustomRequestEntity entity = new CustomRequestEntity(userId, request.title(), request.description());
        repository.save(entity);
        return toDto(entity);
    }

    @Transactional(readOnly = true)
    public List<CustomRequestDto> listForUser(UUID userId) {
        return repository.findAllByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CustomRequestDto> listForAdmin() {
        return repository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::toDto)
                .toList();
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
        entity.touch();
        repository.save(entity);
        return toDto(entity);
    }

    private CustomRequestDto toDto(CustomRequestEntity entity) {
        AppUser user = users.findById(entity.getUserId()).orElse(null);
        return CustomRequestDto.from(entity, user);
    }
}
