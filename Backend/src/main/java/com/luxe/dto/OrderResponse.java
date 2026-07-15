package com.luxe.dto;

import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
public class OrderResponse {

    private Long id;
    private String orderId;
    private String status;
    private Double totalAmount;
    private Double deliveryCharge;
    private String paymentMethod;
    private boolean paymentDone;

    private String deliveryName;
    private String deliveryPhone;
    private String deliveryAddress;
    private String deliveryCity;
    private String deliveryPin;
    private String deliveryState;

    private List<OrderItemResponse> items;
    private LocalDateTime createdAt;

    @Data
    public static class OrderItemResponse {
        private Long productId;
        private String productName;
        private String productEmoji;
        private Integer quantity;
        private Double priceAtPurchase;
    }
}