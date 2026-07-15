package com.luxe.service.impl;

import com.luxe.db.dao.Orderdao;
import com.luxe.db.dao.Productdao;
import com.luxe.db.dao.Userdao;
import com.luxe.dto.OrderRequest;
import com.luxe.dto.OrderResponse;
import com.luxe.entity.Order;
import com.luxe.entity.OrderItem;
import com.luxe.entity.Product;
import com.luxe.entity.User;
import com.luxe.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private final Orderdao orderdao;
    private final Userdao userdao;
    private final Productdao productdao;

    @Override
    public OrderResponse placeOrder(OrderRequest request, String userEmail) {

        User user = userdao.findByEmail(userEmail);
        if (user == null) throw new RuntimeException("User not found");

        List<OrderItem> orderItems = new ArrayList<>();
        double total = 0.0;

        for (OrderRequest.CartItem cartItem : request.getItems()) {
            Product product = productdao.findById(cartItem.getProductId());
            if (product == null)
                throw new RuntimeException("Product not found: " + cartItem.getProductId());

            if (product.getStock() < cartItem.getQuantity())
                throw new RuntimeException("Insufficient stock for: " + product.getName());

            productdao.reduceStock(product.getId(), cartItem.getQuantity());

            OrderItem item = new OrderItem();
            item.setProduct(product);
            item.setQuantity(cartItem.getQuantity());
            item.setPriceAtPurchase(product.getPrice());
            orderItems.add(item);

            total += product.getPrice() * cartItem.getQuantity();
        }

        double deliveryCharge = total >= 999 ? 0.0 : 99.0;
        String orderId = "LX-" + java.time.Year.now().getValue()
                       + "-" + (10000 + (int)(Math.random() * 90000));

        Order order = new Order();
        order.setOrderId(orderId);
        order.setUser(user);
        order.setItems(orderItems);
        order.setTotalAmount(total);
        order.setDeliveryCharge(deliveryCharge);
        order.setStatus(Order.OrderStatus.PROCESSING);
        order.setDeliveryName(request.getDeliveryName());
        order.setDeliveryPhone(request.getDeliveryPhone());
        order.setDeliveryAddress(request.getDeliveryAddress());
        order.setDeliveryCity(request.getDeliveryCity());
        order.setDeliveryPin(request.getDeliveryPin());
        order.setDeliveryState(request.getDeliveryState());
        order.setPaymentMethod(Order.PaymentMethod.valueOf(request.getPaymentMethod()));
        order.setPaymentId(request.getPaymentId());
        order.setPaymentDone(request.getPaymentId() != null);

        orderdao.insertOrder(order);
        return toResponse(order);
    }

    @Override
    public List<OrderResponse> getMyOrders(String userEmail) {
        User user = userdao.findByEmail(userEmail);
        if (user == null) throw new RuntimeException("User not found");

        return orderdao.findByUserId(user.getId())
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    public OrderResponse getOrderById(String orderId, String userEmail) {
        Order order = orderdao.findByOrderId(orderId);
        if (order == null) throw new RuntimeException("Order not found: " + orderId);
        if (!order.getUser().getEmail().equals(userEmail))
            throw new RuntimeException("Access denied");
        return toResponse(order);
    }

    @Override
    public List<OrderResponse> getAllOrders() {
        return orderdao.findAll()
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    public OrderResponse updateStatus(String orderId, Order.OrderStatus status) {
        orderdao.updateStatus(orderId, status.name());
        Order order = orderdao.findByOrderId(orderId);
        return toResponse(order);
    }

    private OrderResponse toResponse(Order order) {
        OrderResponse res = new OrderResponse();
        res.setId(order.getId());
        res.setOrderId(order.getOrderId());
        res.setStatus(order.getStatus() != null ? order.getStatus().name() : null);
        res.setTotalAmount(order.getTotalAmount());
        res.setDeliveryCharge(order.getDeliveryCharge());
        res.setPaymentMethod(order.getPaymentMethod() != null
                ? order.getPaymentMethod().name() : null);
        res.setPaymentDone(order.isPaymentDone());
        res.setDeliveryName(order.getDeliveryName());
        res.setDeliveryPhone(order.getDeliveryPhone());
        res.setDeliveryAddress(order.getDeliveryAddress());
        res.setDeliveryCity(order.getDeliveryCity());
        res.setDeliveryPin(order.getDeliveryPin());
        res.setDeliveryState(order.getDeliveryState());
        res.setCreatedAt(order.getCreatedAt());

        if (order.getItems() != null) {
            res.setItems(order.getItems().stream().map(item -> {
                OrderResponse.OrderItemResponse ir = new OrderResponse.OrderItemResponse();
                ir.setProductId(item.getProduct().getId());
                ir.setProductName(item.getProduct().getName());
                ir.setProductEmoji(item.getProduct().getEmoji());
                ir.setQuantity(item.getQuantity());
                ir.setPriceAtPurchase(item.getPriceAtPurchase());
                return ir;
            }).collect(Collectors.toList()));
        }
        return res;
    }
}