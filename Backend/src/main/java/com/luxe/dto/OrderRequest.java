package com.luxe.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.Data;

import java.util.List;

@Data
public class OrderRequest {

    @NotEmpty(message = "Cart cannot be empty")
    private List<CartItem> items;

    @NotBlank(message = "Name is required")
    private String deliveryName;

    @NotBlank(message = "Phone is required")
    private String deliveryPhone;

    @NotBlank(message = "Address is required")
    private String deliveryAddress;

    @NotBlank(message = "City is required")
    private String deliveryCity;

    @NotBlank(message = "PIN code is required")
    private String deliveryPin;

    @NotBlank(message = "State is required")
    private String deliveryState;

    private String paymentMethod;   // CARD, UPI, COD
    private String paymentId;       // from payment gateway

    @Data
    public static class CartItem {
        private Long productId;
        private Integer quantity;
    }
}