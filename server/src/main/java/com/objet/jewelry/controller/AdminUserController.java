package com.objet.jewelry.controller;

import com.objet.jewelry.auth.AppUser;
import com.objet.jewelry.auth.AppUserRepository;
import com.objet.jewelry.auth.AuthService;
import com.objet.jewelry.auth.AuthUserPrincipal;
import com.objet.jewelry.auth.UserRole;
import com.objet.jewelry.auth.dto.AdminUserPatchRequest;
import com.objet.jewelry.auth.dto.UpdateProfileRequest;
import com.objet.jewelry.auth.dto.UserDto;
import com.objet.jewelry.order.OrderDto;
import com.objet.jewelry.order.OrderRepository;
import com.objet.jewelry.service.CustomRequestService;
import com.objet.jewelry.service.InquiryService;
import com.objet.jewelry.support.CustomRequestDto;
import com.objet.jewelry.support.InquiryDto;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/admin/users")
@PreAuthorize("hasRole('ADMIN')")
public class AdminUserController {

    public record RoleUpdateRequest(UserRole role) {
    }

    public record AdminCreateUserRequest(
            @NotBlank String name,
            @NotBlank @Email String email,
            @NotBlank String password,
            UserRole role
    ) {
    }

    public record AdminUserDetail(
            UserDto user,
            long orderCount,
            long paidSpend,
            long inquiryCount,
            long customRequestCount,
            List<OrderDto> orders,
            List<InquiryDto> inquiries,
            List<CustomRequestDto> customRequests
    ) {
    }

    private final AppUserRepository users;
    private final AuthService authService;
    private final OrderRepository orders;
    private final InquiryService inquiryService;
    private final CustomRequestService customRequestService;

    public AdminUserController(
            AppUserRepository users,
            AuthService authService,
            OrderRepository orders,
            InquiryService inquiryService,
            CustomRequestService customRequestService
    ) {
        this.users = users;
        this.authService = authService;
        this.orders = orders;
        this.inquiryService = inquiryService;
        this.customRequestService = customRequestService;
    }

    @PostMapping
    public UserDto create(@Valid @RequestBody AdminCreateUserRequest request) {
        return authService.createByAdmin(request.name(), request.email(), request.password(), request.role());
    }

    @DeleteMapping("/{id}")
    public void delete(@AuthenticationPrincipal AuthUserPrincipal principal, @PathVariable UUID id) {
        if (principal != null && id.equals(principal.id())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "로그인한 계정은 여기서 삭제할 수 없습니다.");
        }
        authService.deleteByAdmin(id);
    }

    @GetMapping
    public List<UserDto> list() {
        return users.findAll().stream()
                .sorted(Comparator.comparing(AppUser::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .map(UserDto::from)
                .toList();
    }

    @GetMapping("/{id}")
    public AdminUserDetail get(@PathVariable UUID id) {
        AppUser user = users.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "회원을 찾을 수 없습니다."));
        List<OrderDto> userOrders = orders.findAllByUserIdOrderByCreatedAtDesc(id).stream()
                .map(OrderDto::from)
                .toList();
        List<InquiryDto> inquiries = inquiryService.listForUser(id);
        List<CustomRequestDto> customs = customRequestService.listForUserAdmin(id);
        long spend = userOrders.stream()
                .filter(o -> "PAID".equals(o.paymentStatus()))
                .mapToLong(OrderDto::totalAmount)
                .sum();
        return new AdminUserDetail(
                UserDto.from(user),
                userOrders.size(),
                spend,
                inquiries.size(),
                customs.size(),
                userOrders,
                inquiries,
                customs
        );
    }

    @GetMapping("/{id}/orders")
    public List<OrderDto> orders(@PathVariable UUID id) {
        requireUser(id);
        return orders.findAllByUserIdOrderByCreatedAtDesc(id).stream().map(OrderDto::from).toList();
    }

    @GetMapping("/{id}/inquiries")
    public List<InquiryDto> inquiries(@PathVariable UUID id) {
        requireUser(id);
        return inquiryService.listForUser(id);
    }

    @GetMapping("/{id}/custom-requests")
    public List<CustomRequestDto> customRequests(@PathVariable UUID id) {
        requireUser(id);
        return customRequestService.listForUserAdmin(id);
    }

    @PutMapping("/{id}")
    public UserDto updateRole(@PathVariable UUID id, @RequestBody RoleUpdateRequest request) {
        if (request == null || request.role() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "role required");
        }
        AppUser user = requireUser(id);
        refuseLastAdminDemotion(user, request.role());
        user.setRole(request.role());
        return UserDto.from(users.save(user));
    }

    @PatchMapping("/{id}")
    public UserDto patch(@PathVariable UUID id, @RequestBody AdminUserPatchRequest request) {
        AppUser user = requireUser(id);
        if (request.role() != null) {
            refuseLastAdminDemotion(user, request.role());
            user.setRole(request.role());
            users.save(user);
        }
        return authService.updateProfile(id, new UpdateProfileRequest(
                request.name(),
                request.phone(),
                request.defaultZip(),
                request.defaultAddress(),
                request.defaultAddressDetail()
        ));
    }

    private void refuseLastAdminDemotion(AppUser user, UserRole next) {
        if (user.getRole() == UserRole.ADMIN && next != UserRole.ADMIN && users.countByRole(UserRole.ADMIN) <= 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "마지막 관리자 권한은 내릴 수 없습니다.");
        }
    }

    private AppUser requireUser(UUID id) {
        return users.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "회원을 찾을 수 없습니다."));
    }
}
