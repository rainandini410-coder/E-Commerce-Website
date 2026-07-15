package com.luxe.entity;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderItem {

    private Long id;
    private Order order;
    private Product product;
    private Integer quantity;
    private Double priceAtPurchase;
}