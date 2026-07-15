package com.luxe.db.dao;

import com.luxe.db.DBConnection;
import com.luxe.entity.Product;
import org.springframework.stereotype.Repository;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

@Repository
public class Productdao {

    // ─────────────────────────────────────────
    // CREATE — Insert a new product
    // ─────────────────────────────────────────
    public long insertProduct(Product product) {
        String sql = "INSERT INTO products "
                   + "(name, category, description, price, original_price, "
                   + " emoji, badge, stock, tags) "
                   + "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";

        try {
            Connection conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);

            ps.setString(1, product.getName());
            ps.setString(2, product.getCategory());
            ps.setString(3, product.getDescription());
            ps.setDouble(4, product.getPrice());

            if (product.getOriginalPrice() != null) {
                ps.setDouble(5, product.getOriginalPrice());
            } else {
                ps.setNull(5, Types.DECIMAL);
            }

            ps.setString(6, product.getEmoji());
            ps.setString(7, product.getBadge());
            ps.setInt(8, product.getStock());
            ps.setString(9, product.getTags());

            ps.executeUpdate();

            ResultSet keys = ps.getGeneratedKeys();
            if (keys.next()) {
                return keys.getLong(1);
            }

        } catch (Exception e) {
            e.printStackTrace();
        }
        return -1;
    }

    // ─────────────────────────────────────────
    // READ — Get all active products
    // ─────────────────────────────────────────
    public List<Product> findAll() {
        String sql = "SELECT * FROM products WHERE active = 1 ORDER BY id";
        List<Product> products = new ArrayList<>();

        try {
            Connection conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql);

            ResultSet rs = ps.executeQuery();

            while (rs.next()) {
                products.add(mapRow(rs));
            }

        } catch (Exception e) {
            e.printStackTrace();
        }
        return products;
    }

    // ─────────────────────────────────────────
    // READ — Get products by category
    // ─────────────────────────────────────────
    public List<Product> findByCategory(String category) {
        String sql = "SELECT * FROM products WHERE category = ? AND active = 1 ORDER BY id";
        List<Product> products = new ArrayList<>();

        try {
            Connection conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql);
            ps.setString(1, category);

            ResultSet rs = ps.executeQuery();

            while (rs.next()) {
                products.add(mapRow(rs));
            }

        } catch (Exception e) {
            e.printStackTrace();
        }
        return products;
    }

    // ─────────────────────────────────────────
    // READ — Search products by name
    // ─────────────────────────────────────────
    public List<Product> search(String keyword) {
        String sql = "SELECT * FROM products WHERE name LIKE ? AND active = 1 ORDER BY id";
        List<Product> products = new ArrayList<>();

        try {
            Connection conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql);
            ps.setString(1, "%" + keyword + "%");

            ResultSet rs = ps.executeQuery();

            while (rs.next()) {
                products.add(mapRow(rs));
            }

        } catch (Exception e) {
            e.printStackTrace();
        }
        return products;
    }

    // ─────────────────────────────────────────
    // READ — Get single product by ID
    // ─────────────────────────────────────────
    public Product findById(long id) {
        String sql = "SELECT * FROM products WHERE id = ? AND active = 1";

        try {
            Connection conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql);
            ps.setLong(1, id);

            ResultSet rs = ps.executeQuery();

            if (rs.next()) {
                return mapRow(rs);
            }

        } catch (Exception e) {
            e.printStackTrace();
        }
        return null;
    }

    // ─────────────────────────────────────────
    // UPDATE — Edit product details
    // ─────────────────────────────────────────
    public boolean updateProduct(Product product) {
        String sql = "UPDATE products "
                   + "SET name = ?, category = ?, description = ?, "
                   + "    price = ?, original_price = ?, stock = ?, badge = ? "
                   + "WHERE id = ?";

        try {
            Connection conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql);

            ps.setString(1, product.getName());
            ps.setString(2, product.getCategory());
            ps.setString(3, product.getDescription());
            ps.setDouble(4, product.getPrice());

            if (product.getOriginalPrice() != null) {
                ps.setDouble(5, product.getOriginalPrice());
            } else {
                ps.setNull(5, Types.DECIMAL);
            }

            ps.setInt(6, product.getStock());
            ps.setString(7, product.getBadge());
            ps.setLong(8, product.getId());

            return ps.executeUpdate() > 0;

        } catch (Exception e) {
            e.printStackTrace();
        }
        return false;
    }

    // ─────────────────────────────────────────
    // UPDATE — Reduce stock after order placed
    // ─────────────────────────────────────────
    public boolean reduceStock(long productId, int quantity) {
        String sql = "UPDATE products SET stock = stock - ? "
                   + "WHERE id = ? AND stock >= ?";

        try {
            Connection conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql);
            ps.setInt(1, quantity);
            ps.setLong(2, productId);
            ps.setInt(3, quantity);

            return ps.executeUpdate() > 0;

        } catch (Exception e) {
            e.printStackTrace();
        }
        return false;
    }

    // ─────────────────────────────────────────
    // DELETE — Soft delete (sets active = 0)
    // ─────────────────────────────────────────
    public boolean softDelete(long id) {
        String sql = "UPDATE products SET active = 0 WHERE id = ?";

        try {
            Connection conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql);
            ps.setLong(1, id);

            return ps.executeUpdate() > 0;

        } catch (Exception e) {
            e.printStackTrace();
        }
        return false;
    }

    // ─────────────────────────────────────────
    // Helper — Map ResultSet row → Product entity
    // ─────────────────────────────────────────
    private Product mapRow(ResultSet rs) throws Exception {
        Product p = new Product();
        p.setId(rs.getLong("id"));
        p.setName(rs.getString("name"));
        p.setCategory(rs.getString("category"));
        p.setDescription(rs.getString("description"));
        p.setPrice(rs.getDouble("price"));

        double original = rs.getDouble("original_price");
        p.setOriginalPrice(rs.wasNull() ? null : original);

        p.setEmoji(rs.getString("emoji"));
        p.setBadge(rs.getString("badge"));
        p.setRating(rs.getDouble("rating"));
        p.setReviewCount(rs.getInt("review_count"));
        p.setStock(rs.getInt("stock"));
        p.setTags(rs.getString("tags"));
        p.setActive(rs.getBoolean("active"));
        return p;
    }
}
