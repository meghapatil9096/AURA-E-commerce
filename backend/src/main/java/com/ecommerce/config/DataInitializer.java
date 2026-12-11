package com.ecommerce.config;

import com.ecommerce.model.Product;
import com.ecommerce.model.User;
import com.ecommerce.repository.ProductRepository;
import com.ecommerce.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(ProductRepository productRepository,
                           UserRepository userRepository,
                           PasswordEncoder passwordEncoder) {
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (!userRepository.existsByEmailIgnoreCase("user@aura.com")) {
            User demoUser = new User();
            demoUser.setName("Demo User");
            demoUser.setEmail("user@aura.com");
            demoUser.setPasswordHash(passwordEncoder.encode("user123"));
            demoUser.setRole("USER");
            userRepository.save(demoUser);
        }

        if (productRepository.count() > 0) {
            return;
        }

        productRepository.saveAll(List.of(
                createProduct(
                        "Studio Wireless Headphones",
                        "Active noise-cancelling over-ear headphones with 40-hour battery life and spatial audio support.",
                        new BigDecimal("249.99"),
                        "Audio",
                        24,
                        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80"
                ),
                createProduct(
                        "Minimalist Mechanical Keyboard",
                        "Hot-swappable 75% wireless mechanical keyboard with aluminum frame and tactile switches.",
                        new BigDecimal("159.00"),
                        "Accessories",
                        15,
                        "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80"
                ),
                createProduct(
                        "Chronograph Leather Watch",
                        "Sapphire crystal dial with Italian vegetable-tanned leather strap and 5ATM water resistance.",
                        new BigDecimal("189.50"),
                        "Watches",
                        12,
                        "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80"
                ),
                createProduct(
                        "Ceramic Pour-Over Kettle",
                        "Precision gooseneck kettle with variable temperature control for specialty coffee brewing.",
                        new BigDecimal("94.00"),
                        "Home",
                        30,
                        "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=800&q=80"
                ),
                createProduct(
                        "Everyday Canvas Backpack",
                        "Water-resistant waxed canvas commuter pack with padded 16-inch laptop sleeve.",
                        new BigDecimal("129.00"),
                        "Bags",
                        18,
                        "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80"
                ),
                createProduct(
                        "Smart Desk Lamp",
                        "Stepless dimming architectural LED lamp with USB-C fast charging base.",
                        new BigDecimal("79.99"),
                        "Home",
                        22,
                        "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80"
                )
        ));
    }

    private Product createProduct(String name, String description, BigDecimal price,
                                  String category, int stock, String imageUrl) {
        Product p = new Product();
        p.setName(name);
        p.setDescription(description);
        p.setPrice(price);
        p.setCategory(category);
        p.setStock(stock);
        p.setImageUrl(imageUrl);
        p.setActive(true);
        return p;
    }
}
