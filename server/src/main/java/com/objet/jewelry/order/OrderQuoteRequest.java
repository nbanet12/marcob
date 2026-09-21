package com.objet.jewelry.order;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

public record OrderQuoteRequest(@NotEmpty @Size(max = 100) List<@Valid @NotNull OrderItemRequest> items) {}
