package com.ecommerce.service;

import com.ecommerce.dto.CheckoutItemRequest;
import com.ecommerce.dto.ProductRequest;
import com.ecommerce.dto.ProductResponse;
import com.ecommerce.exception.ResourceNotFoundException;
import com.ecommerce.model.Product;
import com.ecommerce.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> getPublicProducts(String category, String search) {
        String normalizedCategory = (category == null || category.isBlank() || "All".equalsIgnoreCase(category))
                ? null
                : category.trim();
        String normalizedSearch = (search == null || search.isBlank()) ? null : search.trim();

        return productRepository.searchActiveProducts(normalizedCategory, normalizedSearch)
                .stream()
                .map(ProductResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProductResponse getPublicProductById(Long id) {
        Product product = productRepository.findByIdAndActiveTrue(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        return ProductResponse.from(product);
    }

    @Transactional(readOnly = true)
    public List<String> getPublicCategories() {
        return productRepository.findActiveCategories();
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> getAllProductsForAdmin() {
        return productRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(ProductResponse::from)
                .toList();
    }

    @Transactional
    public ProductResponse createProduct(ProductRequest request) {
        Product product = new Product();
        applyRequest(product, request);
        Product saved = productRepository.save(product);
        return ProductResponse.from(saved);
    }

    @Transactional
    public ProductResponse updateProduct(Long id, ProductRequest request) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        applyRequest(product, request);
        Product saved = productRepository.save(product);
        return ProductResponse.from(saved);
    }

    @Transactional
    public ProductResponse toggleProductVisibility(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        product.setActive(!product.isActive());
        Product saved = productRepository.save(product);
        return ProductResponse.from(saved);
    }

    @Transactional
    public void deleteProduct(Long id) {
        if (!productRepository.existsById(id)) {
            throw new ResourceNotFoundException("Product not found with id: " + id);
        }
        productRepository.deleteById(id);
    }

    @Transactional
    public List<ProductResponse> checkout(List<CheckoutItemRequest> items) {
        List<ProductResponse> updated = new ArrayList<>();
        for (CheckoutItemRequest item : items) {
            Product product = productRepository.findByIdAndActiveTrue(item.productId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Product not available with id: " + item.productId()));

            if (product.getStock() < item.quantity()) {
                throw new IllegalStateException(
                        "Insufficient stock for \"" + product.getName() + "\" (available: " + product.getStock() + ")");
            }

            product.setStock(product.getStock() - item.quantity());
            updated.add(ProductResponse.from(productRepository.save(product)));
        }
        return updated;
    }

    private void applyRequest(Product product, ProductRequest request) {
        product.setName(request.name().trim());
        product.setDescription(request.description().trim());
        product.setPrice(request.price());
        product.setCategory(request.category().trim());
        product.setStock(request.stock());
        product.setImageUrl(request.imageUrl() == null || request.imageUrl().isBlank()
                ? null
                : request.imageUrl().trim());
        product.setActive(request.active() == null || request.active());
    }
}
