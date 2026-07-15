package com.luxe.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import lombok.Data;

@Data
public class ProductRequest {

    @NotBlank(message = "Product name is required")
    private String name;

    @NotBlank(message = "Category is required")
    private String category;

    private String description;

    @Positive(message = "Price must be positive")
    private Double price;

    private Double originalPrice;
    private String emoji;
    private String badge;
    private Integer stock;
    private String tags;
}