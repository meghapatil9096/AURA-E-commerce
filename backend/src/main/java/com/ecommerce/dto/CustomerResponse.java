package com.ecommerce.dto;

import com.ecommerce.model.User;
import java.time.Instant;

public record CustomerResponse(
        Long id,
        String name,
        String email,
        boolean online,
        Instant lastActiveAt,
        Instant createdAt
) {
    public static CustomerResponse from(User user) {
        return new CustomerResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.isOnline(),
                user.getLastActiveAt(),
                user.getCreatedAt()
        );
    }
}
