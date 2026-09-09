package com.objet.jewelry.service;

import com.objet.jewelry.auth.AppUserRepository;
import com.objet.jewelry.catalog.CollectionRepository;
import com.objet.jewelry.catalog.ProductEntity;
import com.objet.jewelry.catalog.ProductRepository;
import com.objet.jewelry.catalog.ProductSizeEmbeddable;
import com.objet.jewelry.cms.NewsletterService;
import com.objet.jewelry.order.OrderEntity;
import com.objet.jewelry.order.OrderRepository;
import com.objet.jewelry.order.OrderStatus;
import com.objet.jewelry.order.PaymentStatus;
import com.objet.jewelry.support.CustomRequestRepository;
import com.objet.jewelry.support.CustomRequestStatus;
import com.objet.jewelry.support.InquiryRepository;
import com.objet.jewelry.support.InquiryStatus;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DashboardService {

    public record RecentOrder(UUID id, String ref, String status, long totalAmount, String productName, Instant createdAt) {
    }

    public record DashboardDto(
            long products,
            long collections,
            long orders,
            long pendingOrders,
            long shippingOrders,
            long unpaidOrders,
            long revenue,
            long customers,
            long newsletter,
            long inquiries,
            long customRequests,
            long openInquiries,
            long openCustomRequests,
            long lowStock,
            List<RecentOrder> recentOrders
    ) {
    }

    private final ProductRepository products;
    private final CollectionRepository collections;
    private final OrderRepository orders;
    private final AppUserRepository users;
    private final NewsletterService newsletter;
    private final InquiryRepository inquiries;
    private final CustomRequestRepository customRequests;

    public DashboardService(
            ProductRepository products,
            CollectionRepository collections,
            OrderRepository orders,
            AppUserRepository users,
            NewsletterService newsletter,
            InquiryRepository inquiries,
            CustomRequestRepository customRequests
    ) {
        this.products = products;
        this.collections = collections;
        this.orders = orders;
        this.users = users;
        this.newsletter = newsletter;
        this.inquiries = inquiries;
        this.customRequests = customRequests;
    }

    @Transactional(readOnly = true)
    public DashboardDto snapshot() {
        List<OrderEntity> allOrders = orders.findAllByOrderByCreatedAtDesc();
        long pending = allOrders.stream()
                .filter(o -> o.getStatus() == OrderStatus.PLACED || o.getStatus() == OrderStatus.ACCEPTED)
                .count();
        long shipping = allOrders.stream()
                .filter(o -> o.getStatus() == OrderStatus.SHIPPING)
                .count();
        long unpaid = allOrders.stream()
                .filter(o -> o.getPaymentStatus() == PaymentStatus.PENDING)
                .count();
        long revenue = allOrders.stream()
                .filter(o -> o.getPaymentStatus() == PaymentStatus.PAID)
                .filter(o -> o.getStatus() != OrderStatus.CANCELLED && o.getStatus() != OrderStatus.REFUNDED)
                .mapToLong(OrderEntity::getTotalAmount)
                .sum();
        long openInquiries = inquiries.countByStatus(InquiryStatus.OPEN);
        long openCustom = customRequests.countByStatusIn(List.of(
                CustomRequestStatus.SUBMITTED, CustomRequestStatus.REVIEWING
        ));
        long lowStock = products.findAll().stream().filter(this::isLowStock).count();
        List<RecentOrder> recent = allOrders.stream().limit(5).map(this::toRecent).toList();
        return new DashboardDto(
                products.count(),
                collections.count(),
                allOrders.size(),
                pending,
                shipping,
                unpaid,
                revenue,
                users.count(),
                newsletter.count(),
                inquiries.count(),
                customRequests.count(),
                openInquiries,
                openCustom,
                lowStock,
                recent
        );
    }

    private boolean isLowStock(ProductEntity product) {
        if (product.getSizes() == null || product.getSizes().isEmpty()) {
            return false;
        }
        int total = product.getSizes().stream().mapToInt(ProductSizeEmbeddable::getQuantity).sum();
        return total <= 2;
    }

    private RecentOrder toRecent(OrderEntity order) {
        String name = "";
        if (order.getItems() != null && !order.getItems().isEmpty()) {
            name = order.getItems().get(0).getProductName();
            if (order.getItems().size() > 1) {
                name = name + " 외 " + (order.getItems().size() - 1);
            }
        }
        return new RecentOrder(order.getId(), order.getRef(), order.getStatus().name(), order.getTotalAmount(), name, order.getCreatedAt());
    }
}
