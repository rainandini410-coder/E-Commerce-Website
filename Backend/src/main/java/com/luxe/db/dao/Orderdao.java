package com.luxe.db.dao;

import com.luxe.db.DBConnection;
import com.luxe.entity.Order;
import com.luxe.entity.OrderItem;
import com.luxe.entity.Product;
import com.luxe.entity.User;
import org.springframework.stereotype.Repository;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

@Repository
public class Orderdao {

    // ─────────────────────────────────────────
    // CREATE — Place a new order
    //
    // Uses TRANSACTION:
    //   Step 1 → INSERT into orders
    //   Step 2 → INSERT into order_items
    //   If anything fails → ROLLBACK both
    // ─────────────────────────────────────────
    public long insertOrder(Order order) {
        long generatedOrderId = -1;

        try {
            Connection conn = DBConnection.getConnection();
            conn.setAutoCommit(false);  // BEGIN TRANSACTION

            // ── Step 1: Insert into orders ──
            String orderSql = "INSERT INTO orders "
                    + "(order_id, user_id, total_amount, delivery_charge, "
                    + " delivery_name, delivery_phone, delivery_address, "
                    + " delivery_city, delivery_pin, delivery_state, "
                    + " payment_method, payment_id, payment_done) "
                    + "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

            PreparedStatement ps = conn.prepareStatement(
                    orderSql, Statement.RETURN_GENERATED_KEYS);

            ps.setString(1,  order.getOrderId());
            ps.setLong(2,    order.getUser().getId());
            ps.setDouble(3,  order.getTotalAmount());
            ps.setDouble(4,  order.getDeliveryCharge());
            ps.setString(5,  order.getDeliveryName());
            ps.setString(6,  order.getDeliveryPhone());
            ps.setString(7,  order.getDeliveryAddress());
            ps.setString(8,  order.getDeliveryCity());
            ps.setString(9,  order.getDeliveryPin());
            ps.setString(10, order.getDeliveryState());
            ps.setString(11, order.getPaymentMethod() != null
                              ? order.getPaymentMethod().name() : null);
            ps.setString(12, order.getPaymentId());
            ps.setBoolean(13, order.isPaymentDone());

            ps.executeUpdate();

            ResultSet keys = ps.getGeneratedKeys();
            if (keys.next()) {
                generatedOrderId = keys.getLong(1);
            }

            // ── Step 2: Insert each item into order_items ──
            String itemSql = "INSERT INTO order_items "
                           + "(order_id, product_id, quantity, price_at_purchase) "
                           + "VALUES (?, ?, ?, ?)";

            PreparedStatement itemPs = conn.prepareStatement(itemSql);

            for (OrderItem item : order.getItems()) {
                itemPs.setLong(1,   generatedOrderId);
                itemPs.setLong(2,   item.getProduct().getId());
                itemPs.setInt(3,    item.getQuantity());
                itemPs.setDouble(4, item.getPriceAtPurchase());
                itemPs.addBatch();
            }
            itemPs.executeBatch();

            conn.commit();  // COMMIT — both inserts succeeded
            System.out.println("Order placed: " + order.getOrderId());

        } catch (Exception e) {
            e.printStackTrace();
            try {
                DBConnection.getConnection().rollback();  // ROLLBACK on failure
                System.out.println("Transaction rolled back.");
            } catch (Exception re) {
                re.printStackTrace();
            }
            return -1;
        }

        return generatedOrderId;
    }

    // ─────────────────────────────────────────
    // READ — Get all orders for a user
    // ─────────────────────────────────────────
    public List<Order> findByUserId(long userId) {
        String sql = "SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC";
        List<Order> orders = new ArrayList<>();

        try {
            Connection conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql);
            ps.setLong(1, userId);

            ResultSet rs = ps.executeQuery();

            while (rs.next()) {
                Order order = mapRow(rs);
                order.setItems(findItemsByOrderDbId(rs.getLong("id")));
                orders.add(order);
            }

        } catch (Exception e) {
            e.printStackTrace();
        }
        return orders;
    }

    // ─────────────────────────────────────────
    // READ — Get single order by order_id string
    // ─────────────────────────────────────────
    public Order findByOrderId(String orderId) {
        String sql = "SELECT * FROM orders WHERE order_id = ?";

        try {
            Connection conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql);
            ps.setString(1, orderId);

            ResultSet rs = ps.executeQuery();

            if (rs.next()) {
                Order order = mapRow(rs);
                order.setItems(findItemsByOrderDbId(rs.getLong("id")));
                return order;
            }

        } catch (Exception e) {
            e.printStackTrace();
        }
        return null;
    }

    // ─────────────────────────────────────────
    // READ — Get all orders (admin panel)
    //        JOIN with users table
    // ─────────────────────────────────────────
    public List<Order> findAll() {
        String sql = "SELECT o.*, u.name AS user_name, u.email AS user_email "
                   + "FROM orders o "
                   + "JOIN users u ON o.user_id = u.id "
                   + "ORDER BY o.created_at DESC";

        List<Order> orders = new ArrayList<>();

        try {
            Connection conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql);

            ResultSet rs = ps.executeQuery();

            while (rs.next()) {
                Order order = mapRow(rs);

                User user = new User();
                user.setName(rs.getString("user_name"));
                user.setEmail(rs.getString("user_email"));
                order.setUser(user);

                order.setItems(findItemsByOrderDbId(rs.getLong("id")));
                orders.add(order);
            }

        } catch (Exception e) {
            e.printStackTrace();
        }
        return orders;
    }

    // ─────────────────────────────────────────
    // UPDATE — Change order status (admin)
    // ─────────────────────────────────────────
    public boolean updateStatus(String orderId, String newStatus) {
        String sql = "UPDATE orders SET status = ? WHERE order_id = ?";

        try {
            Connection conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql);
            ps.setString(1, newStatus);
            ps.setString(2, orderId);

            return ps.executeUpdate() > 0;

        } catch (Exception e) {
            e.printStackTrace();
        }
        return false;
    }

    // ─────────────────────────────────────────
    // Helper — Get items for an order
    //          JOIN order_items with products
    // ─────────────────────────────────────────
    private List<OrderItem> findItemsByOrderDbId(long orderDbId) {
        String sql = "SELECT oi.*, p.name AS product_name, p.emoji AS product_emoji "
                   + "FROM order_items oi "
                   + "JOIN products p ON oi.product_id = p.id "
                   + "WHERE oi.order_id = ?";

        List<OrderItem> items = new ArrayList<>();

        try {
            Connection conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql);
            ps.setLong(1, orderDbId);

            ResultSet rs = ps.executeQuery();

            while (rs.next()) {
                OrderItem item = new OrderItem();
                item.setQuantity(rs.getInt("quantity"));
                item.setPriceAtPurchase(rs.getDouble("price_at_purchase"));

                Product product = new Product();
                product.setId(rs.getLong("product_id"));
                product.setName(rs.getString("product_name"));
                product.setEmoji(rs.getString("product_emoji"));
                item.setProduct(product);

                items.add(item);
            }

        } catch (Exception e) {
            e.printStackTrace();
        }
        return items;
    }

    // ─────────────────────────────────────────
    // Helper — Map ResultSet row → Order entity
    // ─────────────────────────────────────────
    private Order mapRow(ResultSet rs) throws Exception {
        Order order = new Order();
        order.setId(rs.getLong("id"));
        order.setOrderId(rs.getString("order_id"));
        order.setTotalAmount(rs.getDouble("total_amount"));
        order.setDeliveryCharge(rs.getDouble("delivery_charge"));
        order.setStatus(Order.OrderStatus.valueOf(rs.getString("status")));
        order.setDeliveryName(rs.getString("delivery_name"));
        order.setDeliveryPhone(rs.getString("delivery_phone"));
        order.setDeliveryAddress(rs.getString("delivery_address"));
        order.setDeliveryCity(rs.getString("delivery_city"));
        order.setDeliveryPin(rs.getString("delivery_pin"));
        order.setDeliveryState(rs.getString("delivery_state"));
        order.setPaymentDone(rs.getBoolean("payment_done"));
        order.setPaymentId(rs.getString("payment_id"));

        String pm = rs.getString("payment_method");
        if (pm != null) {
            order.setPaymentMethod(Order.PaymentMethod.valueOf(pm));
        }

        Timestamp ts = rs.getTimestamp("created_at");
        if (ts != null) {
            order.setCreatedAt(ts.toLocalDateTime());
        }

        User user = new User();
        user.setId(rs.getLong("user_id"));
        order.setUser(user);

        return order;
    }
}
