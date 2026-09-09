package com.objet.jewelry.auth.dto;

import com.objet.jewelry.auth.UserRole;

public record AdminUserPatchRequest(
        String name,
        String phone,
        String defaultZip,
        String defaultAddress,
        String defaultAddressDetail,
        UserRole role
) {
}
