package com.luxe.entity;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Product {

    private Long id;
    private String name;
    private String category;
    private String description;
    private Double price;
    private Double originalPrice;
    private String emoji;
    private String badge;
    private Double rating = 0.0;
    private Integer reviewCount = 0;
    private Integer stock = 0;
    private String tags;
    private boolean active = true;
}