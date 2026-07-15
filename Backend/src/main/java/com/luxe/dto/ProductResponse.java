package com.luxe.dto;

import lombok.Data;

@Data
public class ProductResponse {

    private Long id;
    private String name;
    private String category;
    private String description;
    private Double price;
    private Double originalPrice;
    private String emoji;
    private String badge;
    private Double rating;
    private Integer reviewCount;
    private Integer stock;
    private String tags;
}