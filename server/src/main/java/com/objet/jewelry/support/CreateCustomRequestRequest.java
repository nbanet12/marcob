package com.objet.jewelry.support;

import jakarta.validation.constraints.NotBlank;

public record CreateCustomRequestRequest(
        @NotBlank String title,
        @NotBlank String description
) {
}
