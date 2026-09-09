package com.objet.jewelry.service;

import com.objet.jewelry.auth.AppUser;
import com.objet.jewelry.auth.AppUserRepository;
import com.objet.jewelry.catalog.ProductEntity;
import com.objet.jewelry.catalog.ProductRepository;
import com.objet.jewelry.order.OrderItemRepository;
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
    private final OrderItemRepository orderItemRepository;
    private final AppUserRepository users;

    public InquiryService(
            InquiryRepository inquiryRepository,
            ProductRepository productRepository,
            OrderItemRepository orderItemRepository,
            AppUserRepository users
    ) {
        this.inquiryRepository = inquiryRepository;
        this.productRepository = productRepository;
        this.orderItemRepository = orderItemRepository;
        this.users = users;
    }

    @Transactional
    public InquiryDto create(UUID userId, CreateInquiryRequest request) {
        String productId = null;

        if (request.type() == InquiryType.PRODUCT) {
            if (request.productIdx() == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "상품 문의는 productIdx가 필요합니다.");
            }
            ProductEntity product = productRepository.findByIdx(request.productIdx())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "상품을 찾을 수 없습니다."));
            productId = product.getId();
            if (!orderItemRepository.existsPurchase(userId, productId)) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "구매한 상품에 대해서만 문의할 수 있습니다.");
            }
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
