package com.luxe.entity;

import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Order {

    private Long id;
    private String orderId;
    private User user;
    private List<OrderItem> items;
    private Double totalAmount;
    private Double deliveryCharge = 0.0;
    private OrderStatus status = OrderStatus.PROCESSING;
    private String deliveryName;
    private String deliveryPhone;
    private String deliveryAddress;
    private String deliveryCity;
    private String deliveryPin;
    private String deliveryState;
    private PaymentMethod paymentMethod;
    private String paymentId;
    private boolean paymentDone = false;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public enum OrderStatus {
        PROCESSING, CONFIRMED, SHIPPED, DELIVERED, CANCELLED, REFUNDED
    }

    public enum PaymentMethod {
        CARD, UPI, COD
    }
}