package com.objet.jewelry.auth.dto;

public record UpdateProfileRequest(
        String name,
        String phone,
        String defaultZip,
        String defaultAddress,
        String defaultAddressDetail
) {
}
