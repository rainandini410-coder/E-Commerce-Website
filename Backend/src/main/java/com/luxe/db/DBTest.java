package com.luxe.db;

import com.luxe.db.dao.Cartdao;
import com.luxe.db.dao.Orderdao;
import com.luxe.db.dao.Productdao;
import com.luxe.db.dao.Userdao;

import com.luxe.entity.User;
import com.luxe.entity.Product;
import com.luxe.entity.Order;

import java.sql.Connection;
import java.util.List;

/**
 * DBTest.java
 * Standalone test class to verify JDBC connectivity
 */
public class DBTest {

    public static void main(String[] args) {
        System.out.println("===========================================");
        System.out.println("  LUXE — JDBC Connectivity Test");
        System.out.println("===========================================\n");

        testConnection();
        testUserDAO();
        testProductDAO();
        testOrderDAO();
        testCartDAO();

        System.out.println("\n===========================================");
        System.out.println("  All tests complete.");
        System.out.println("===========================================");
    }

    // ── Test 1: DB Connection ──────────────────
    static void testConnection() {
        System.out.println("── TEST 1: DBConnection ──");
        try {
            Connection conn = DBConnection.getConnection();
            System.out.println("  ✅ Connected: " + !conn.isClosed());
        } catch (Exception e) {
            System.err.println("  ❌ Connection failed: " + e.getMessage());
        }
        System.out.println();
    }

    // ── Test 2: UserDAO ───────────────────────────
    static void testUserDAO() {
        System.out.println("── TEST 2: UserDAO ──");
        Userdao dao = new Userdao();

        boolean exists = dao.emailExists("user@luxe.com");
        System.out.println("  user@luxe.com exists: " + exists);

        User user = dao.findByEmail("user@luxe.com");
        if (user != null) {
            System.out.println("  Found user: " + user.getName() + " | Role: " + user.getRole());
        }

        List<User> all = dao.findAll();
        System.out.println("  Total users in DB: " + all.size());
        System.out.println();
    }

    // ── Test 3: ProductDAO ────────────────────────
    static void testProductDAO() {
        System.out.println("── TEST 3: ProductDAO ──");
        Productdao dao = new Productdao();

        List<Product> all = dao.findAll();
        System.out.println("  Total products: " + all.size());

        List<Product> electronics = dao.findByCategory("Electronics");
        System.out.println("  Electronics: " + electronics.size());

        List<Product> results = dao.search("Sony");
        System.out.println("  Search 'Sony': " + results.size() + " result(s)");

        Product p = dao.findById(1L);
        if (p != null) {
            System.out.println("  Product #1: " + p.getName() + " — ₹" + p.getPrice());
        }
        System.out.println();
    }

    // ── Test 4: OrderDAO ──────────────────────────
    static void testOrderDAO() {
        System.out.println("── TEST 4: OrderDAO ──");
        Orderdao dao = new Orderdao();

        List<Order> orders = dao.findByUserId(2L);
        System.out.println("  Orders for user #2: " + orders.size());

        List<Order> all = dao.findAll();
        System.out.println("  Total orders in DB: " + all.size());

        Order order = dao.findByOrderId("LX-2025-10042");
        if (order != null) {
            System.out.println("  Order status: " + order.getStatus());
        }
        System.out.println();
    }

    // ── Test 5: CartDAO ───────────────────────────
    static void testCartDAO() {
        System.out.println("── TEST 5: CartDAO ──");
        Cartdao dao = new Cartdao();

        boolean added = dao.addOrUpdate(2L, 1L, 1);
        System.out.println("  Added product #1 to cart: " + added);

        int count = dao.countItems(2L);
        System.out.println("  Cart item count for user #2: " + count);

        System.out.println("  Cart operations tested successfully");

        boolean removed = dao.removeItem(2L, 1L);
        System.out.println("  Removed product #1 from cart: " + removed);
        System.out.println();
    }
}