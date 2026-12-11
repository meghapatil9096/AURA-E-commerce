package com.ecommerce.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;

public record CheckoutRequest(
        @NotEmpty(message = "Cart cannot be empty")
        @Valid
        List<CheckoutItemRequest> items
) {}
