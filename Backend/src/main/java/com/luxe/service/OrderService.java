package com.luxe.service;

import com.luxe.dto.OrderRequest;
import com.luxe.dto.OrderResponse;
import com.luxe.entity.Order;

import java.util.List;

public interface OrderService {

    OrderResponse placeOrder(OrderRequest request, String userEmail);

    List<OrderResponse> getMyOrders(String userEmail);

    OrderResponse getOrderById(String orderId, String userEmail);

    // Admin only
    List<OrderResponse> getAllOrders();

    OrderResponse updateStatus(String orderId, Order.OrderStatus status);
}