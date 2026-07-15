package com.luxe.service;

import com.luxe.dto.ProductRequest;
import com.luxe.dto.ProductResponse;

import java.util.List;

public interface ProductService{

    List<ProductResponse> getAllProducts();

    List<ProductResponse> getByCategory(String category);

    List<ProductResponse> searchProducts(String keyword);

    ProductResponse getById(Long id);

    ProductResponse createProduct(ProductRequest request);

    ProductResponse updateProduct(Long id, ProductRequest request);

    void deleteProduct(Long id);
}