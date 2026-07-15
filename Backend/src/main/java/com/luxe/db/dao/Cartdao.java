package com.luxe.db.dao;

import com.luxe.db.DBConnection;
import org.springframework.stereotype.Repository;

import java.sql.*;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Repository
public class Cartdao {

    // ─────────────────────────────────────────
    // ADD or UPDATE — Upsert cart item
    // If product already in cart → increase qty
    // If not in cart → insert new row
    // ─────────────────────────────────────────
    public boolean addOrUpdate(long userId, long productId, int quantity) {
        String sql = "INSERT INTO cart (user_id, product_id, quantity) "
                   + "VALUES (?, ?, ?) "
                   + "ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)";

        try {
            Connection conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql);
            ps.setLong(1, userId);
            ps.setLong(2, productId);
            ps.setInt(3, quantity);

            return ps.executeUpdate() > 0;

        } catch (Exception e) {
            e.printStackTrace();
        }
        return false;
    }

    // ─────────────────────────────────────────
    // READ — Get all cart items for a user
    //        JOIN with products table
    // ─────────────────────────────────────────
    public List<Map<String, Object>> findByUserId(long userId) {
        String sql = "SELECT c.id, c.quantity, "
                   + "       p.id AS product_id, p.name, p.price, "
                   + "       p.original_price, p.emoji, p.category, p.stock "
                   + "FROM cart c "
                   + "JOIN products p ON c.product_id = p.id "
                   + "WHERE c.user_id = ? "
                   + "ORDER BY c.added_at DESC";

        List<Map<String, Object>> items = new ArrayList<>();

        try {
            Connection conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql);
            ps.setLong(1, userId);

            ResultSet rs = ps.executeQuery();

            while (rs.next()) {
                Map<String, Object> item = new HashMap<>();
                item.put("cartId",        rs.getLong("id"));
                item.put("quantity",      rs.getInt("quantity"));
                item.put("productId",     rs.getLong("product_id"));
                item.put("name",          rs.getString("name"));
                item.put("price",         rs.getDouble("price"));
                item.put("originalPrice", rs.getObject("original_price"));
                item.put("emoji",         rs.getString("emoji"));
                item.put("category",      rs.getString("category"));
                item.put("stock",         rs.getInt("stock"));
                items.add(item);
            }

        } catch (Exception e) {
            e.printStackTrace();
        }
        return items;
    }

    // ─────────────────────────────────────────
    // UPDATE — Set exact quantity for an item
    // ─────────────────────────────────────────
    public boolean updateQuantity(long userId, long productId, int newQuantity) {
        String sql = "UPDATE cart SET quantity = ? "
                   + "WHERE user_id = ? AND product_id = ?";

        try {
            Connection conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql);
            ps.setInt(1, newQuantity);
            ps.setLong(2, userId);
            ps.setLong(3, productId);

            return ps.executeUpdate() > 0;

        } catch (Exception e) {
            e.printStackTrace();
        }
        return false;
    }

    // ─────────────────────────────────────────
    // DELETE — Remove one item from cart
    // ─────────────────────────────────────────
    public boolean removeItem(long userId, long productId) {
        String sql = "DELETE FROM cart WHERE user_id = ? AND product_id = ?";

        try {
            Connection conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql);
            ps.setLong(1, userId);
            ps.setLong(2, productId);

            return ps.executeUpdate() > 0;

        } catch (Exception e) {
            e.printStackTrace();
        }
        return false;
    }

    // ─────────────────────────────────────────
    // DELETE — Clear entire cart after order
    // ─────────────────────────────────────────
    public boolean clearCart(long userId) {
        String sql = "DELETE FROM cart WHERE user_id = ?";

        try {
            Connection conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql);
            ps.setLong(1, userId);

            return ps.executeUpdate() >= 0;

        } catch (Exception e) {
            e.printStackTrace();
        }
        return false;
    }

    // ─────────────────────────────────────────
    // READ — Count total items in cart
    // ─────────────────────────────────────────
    public int countItems(long userId) {
        String sql = "SELECT COALESCE(SUM(quantity), 0) FROM cart WHERE user_id = ?";

        try {
            Connection conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql);
            ps.setLong(1, userId);

            ResultSet rs = ps.executeQuery();

            if (rs.next()) {
                return rs.getInt(1);
            }

        } catch (Exception e) {
            e.printStackTrace();
        }
        return 0;
    }
}
