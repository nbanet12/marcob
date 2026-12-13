package com.objet.jewelry.service;

import com.objet.jewelry.auth.AppUser;
import com.objet.jewelry.auth.AppUserRepository;
import com.objet.jewelry.catalog.ProductEntity;
import com.objet.jewelry.catalog.ProductRepository;
import com.objet.jewelry.support.AdminInquiryUpdateRequest;
import com.objet.jewelry.support.CreateInquiryRequest;
import com.objet.jewelry.support.InquiryDto;
import com.objet.jewelry.support.InquiryEntity;
import com.objet.jewelry.support.InquiryRepository;
import com.objet.jewelry.support.InquiryStatus;
import com.objet.jewelry.support.InquiryType;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class InquiryService {

    private final InquiryRepository inquiryRepository;
    private final ProductRepository productRepository;
    private final AppUserRepository users;

    public InquiryService(
            InquiryRepository inquiryRepository,
            ProductRepository productRepository,
            AppUserRepository users
    ) {
        this.inquiryRepository = inquiryRepository;
        this.productRepository = productRepository;
        this.users = users;
    }

    @Transactional
    public InquiryDto create(UUID userId, CreateInquiryRequest request) {
        String productId = null;

        if (request.type() == InquiryType.PRODUCT && request.productIdx() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "상품 문의는 productIdx가 필요합니다.");
        }
        if (request.productIdx() != null) {
            ProductEntity product = productRepository.findByIdx(request.productIdx())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "상품을 찾을 수 없습니다."));
            productId = product.getId();
        }

        InquiryEntity entity = new InquiryEntity(
                userId, request.type(), productId, request.orderId(), request.subject(), request.body()
        );
        inquiryRepository.save(entity);
        return toDto(entity);
    }

    @Transactional(readOnly = true)
    public List<InquiryDto> listForUser(UUID userId) {
        return inquiryRepository.findAllByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<InquiryDto> listForAdmin() {
        return inquiryRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public InquiryDto createForAdmin(UUID userId, String email, CreateInquiryRequest request) {
        return create(resolveMember(userId, email), request);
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
        if (!inquiryRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "문의를 찾을 수 없습니다.");
        }
        inquiryRepository.deleteById(id);
    }

    @Transactional
    public InquiryDto updateForAdmin(UUID id, AdminInquiryUpdateRequest request) {
        InquiryEntity entity = inquiryRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "문의를 찾을 수 없습니다."));

        if (request.adminReply() != null) {
            entity.setAdminReply(request.adminReply());
            if (request.status() == null) {
                entity.setStatus(InquiryStatus.ANSWERED);
            }
        }
        if (request.status() != null && !request.status().isBlank()) {
            try {
                entity.setStatus(InquiryStatus.valueOf(request.status().trim().toUpperCase(Locale.ROOT)));
            } catch (IllegalArgumentException ex) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "잘못된 상태입니다: " + request.status());
            }
        }
        entity.touch();
        inquiryRepository.save(entity);
        return toDto(entity);
    }

    private InquiryDto toDto(InquiryEntity entity) {
        AppUser user = users.findById(entity.getUserId()).orElse(null);
        return InquiryDto.from(entity, user);
    }
}
