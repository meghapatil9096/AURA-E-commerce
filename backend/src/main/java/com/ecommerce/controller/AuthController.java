package com.ecommerce.controller;

import com.ecommerce.dto.ForgotPasswordRequest;
import com.ecommerce.dto.LoginRequest;
import com.ecommerce.dto.LoginResponse;
import com.ecommerce.dto.ResetPasswordRequest;
import com.ecommerce.dto.UserLoginRequest;
import com.ecommerce.dto.UserRegisterRequest;
import com.ecommerce.exception.ResourceNotFoundException;
import com.ecommerce.model.User;
import com.ecommerce.repository.UserRepository;
import com.ecommerce.security.JwtService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final JwtService jwtService;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final String adminUsername;
    private final String adminPassword;

    public AuthController(JwtService jwtService,
                          UserRepository userRepository,
                          PasswordEncoder passwordEncoder,
                          @Value("${app.admin.username}") String adminUsername,
                          @Value("${app.admin.password}") String adminPassword) {
        this.jwtService = jwtService;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminUsername = adminUsername;
        this.adminPassword = adminPassword;
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        boolean usernameMatches = constantTimeEquals(adminUsername, request.username());
        boolean passwordMatches = constantTimeEquals(adminPassword, request.password());

        if (!usernameMatches || !passwordMatches) {
            throw new BadCredentialsException("Invalid admin username or password");
        }

        String token = jwtService.generateToken(adminUsername, "ADMIN");
        return ResponseEntity.ok(new LoginResponse(
                token,
                adminUsername,
                "ADMIN",
                jwtService.getExpirationMs()
        ));
    }

    @PostMapping("/register")
    public ResponseEntity<LoginResponse> register(@Valid @RequestBody UserRegisterRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new IllegalArgumentException("An account with this email already exists");
        }

        User user = new User();
        user.setName(request.name().trim());
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole("USER");
        user.setOnline(true);
        user.setLastActiveAt(Instant.now());
        User saved = userRepository.save(user);

        String token = jwtService.generateToken(saved.getEmail(), saved.getRole());
        return ResponseEntity.status(HttpStatus.CREATED).body(new LoginResponse(
                token,
                saved.getName(),
                saved.getRole(),
                jwtService.getExpirationMs()
        ));
    }

    @PostMapping("/user/login")
    public ResponseEntity<LoginResponse> userLogin(@Valid @RequestBody UserLoginRequest request) {
        User user = userRepository.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new BadCredentialsException("Invalid email or password");
        }

        user.setOnline(true);
        user.setLastActiveAt(Instant.now());
        userRepository.save(user);

        String token = jwtService.generateToken(user.getEmail(), user.getRole());
        return ResponseEntity.ok(new LoginResponse(
                token,
                user.getName(),
                user.getRole(),
                jwtService.getExpirationMs()
        ));
    }

    @PostMapping("/user/logout")
    public ResponseEntity<Void> userLogout(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            jwtService.validateAndParse(token).ifPresent(claims -> {
                userRepository.findByEmailIgnoreCase(claims.username()).ifPresent(user -> {
                    user.setOnline(false);
                    userRepository.save(user);
                });
            });
        }
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, String>> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        User user = userRepository.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> new ResourceNotFoundException("No account found with that email"));

        String resetCode = String.format("%06d", SECURE_RANDOM.nextInt(1_000_000));
        user.setResetToken(resetCode);
        user.setResetTokenExpiry(Instant.now().plusSeconds(900));
        userRepository.save(user);

        return ResponseEntity.ok(Map.of(
                "message", "Reset code generated. Valid for 15 minutes.",
                "resetCode", resetCode
        ));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<Map<String, String>> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        User user = userRepository.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> new ResourceNotFoundException("No account found with that email"));

        if (user.getResetToken() == null
                || user.getResetTokenExpiry() == null
                || Instant.now().isAfter(user.getResetTokenExpiry())
                || !constantTimeEquals(user.getResetToken(), request.token().trim())) {
            throw new BadCredentialsException("Invalid or expired reset code");
        }

        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        user.setResetToken(null);
        user.setResetTokenExpiry(null);
        userRepository.save(user);

        return ResponseEntity.ok(Map.of(
                "message", "Password updated successfully. You can now sign in."
        ));
    }

    private boolean constantTimeEquals(String a, String b) {
        if (a == null || b == null) return false;
        return MessageDigest.isEqual(
                a.getBytes(StandardCharsets.UTF_8),
                b.getBytes(StandardCharsets.UTF_8)
        );
    }
}
