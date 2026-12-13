package com.objet.jewelry.controller;

import com.objet.jewelry.order.AdminOrderUpdateRequest;
import com.objet.jewelry.order.OrderDto;
import com.objet.jewelry.service.OrderService;
import java.util.List;
import java.util.UUID;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/orders")
@PreAuthorize("hasRole('ADMIN')")
public class AdminOrderController {

    private final OrderService orderService;

    public AdminOrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping
    public List<OrderDto> list() {
        return orderService.listOrdersForAdmin();
    }

    @GetMapping("/{id}")
    public OrderDto get(@PathVariable UUID id) {
        return orderService.getOrderForAdmin(id);
    }

    @PatchMapping("/{id}")
    public OrderDto update(@PathVariable UUID id, @RequestBody AdminOrderUpdateRequest request) {
        return orderService.updateOrderAdmin(id, request);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable UUID id) {
        orderService.deleteForAdmin(id);
    }

    @PostMapping("/{id}/notify")
    public OrderDto notifyShipped(@PathVariable UUID id) {
        return orderService.resendShippedNotification(id);
    }
}
