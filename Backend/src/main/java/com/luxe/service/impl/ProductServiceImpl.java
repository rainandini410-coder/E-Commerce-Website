package com.luxe.service.impl;

import com.luxe.db.dao.Productdao;
import com.luxe.dto.ProductRequest;
import com.luxe.dto.ProductResponse;
import com.luxe.entity.Product;
import com.luxe.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {

    private final Productdao productdao;

    @Override
    public List<ProductResponse> getAllProducts() {
        return productdao.findAll()           // ✅ JDBC method
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<ProductResponse> getByCategory(String category) {
        return productdao.findByCategory(category)   // ✅ JDBC method
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<ProductResponse> searchProducts(String keyword) {
        return productdao.search(keyword)     // ✅ JDBC method
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public ProductResponse getById(Long id) {
        Product product = productdao.findById(id);   // ✅ JDBC method
        if (product == null) {
            throw new RuntimeException("Product not found: " + id);
        }
        return toResponse(product);
    }

    @Override
    public ProductResponse createProduct(ProductRequest request) {
        Product product = new Product();
        product.setName(request.getName());
        product.setCategory(request.getCategory());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setOriginalPrice(request.getOriginalPrice());
        product.setEmoji(request.getEmoji());
        product.setBadge(request.getBadge());
        product.setStock(request.getStock());
        product.setTags(request.getTags());

        long newId = productdao.insertProduct(product);  // ✅ JDBC method
        product.setId(newId);
        return toResponse(product);
    }

    @Override
    public ProductResponse updateProduct(Long id, ProductRequest request) {
        Product product = productdao.findById(id);   // ✅ JDBC method
        if (product == null) {
            throw new RuntimeException("Product not found: " + id);
        }
        product.setName(request.getName());
        product.setCategory(request.getCategory());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setOriginalPrice(request.getOriginalPrice());
        product.setEmoji(request.getEmoji());
        product.setBadge(request.getBadge());
        product.setStock(request.getStock());
        product.setTags(request.getTags());

        productdao.updateProduct(product);   // ✅ JDBC method
        return toResponse(product);
    }

    @Override
    public void deleteProduct(Long id) {
        productdao.softDelete(id);           // ✅ JDBC method
    }

    // ---- Entity → DTO ----
    private ProductResponse toResponse(Product p) {
        ProductResponse res = new ProductResponse();
        res.setId(p.getId());
        res.setName(p.getName());
        res.setCategory(p.getCategory());
        res.setDescription(p.getDescription());
        res.setPrice(p.getPrice());
        res.setOriginalPrice(p.getOriginalPrice());
        res.setEmoji(p.getEmoji());
        res.setBadge(p.getBadge());
        res.setRating(p.getRating());
        res.setReviewCount(p.getReviewCount());
        res.setStock(p.getStock());
        res.setTags(p.getTags());
        return res;
    }
}