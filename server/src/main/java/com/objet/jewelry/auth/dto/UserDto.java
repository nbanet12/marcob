package com.objet.jewelry.auth.dto;

import com.objet.jewelry.auth.AppUser;
import com.objet.jewelry.auth.UserRole;
import java.time.Instant;
import java.util.UUID;

public record UserDto(
        UUID id,
        String email,
        String name,
        UserRole role,
        Instant createdAt,
        String phone,
        String defaultZip,
        String defaultAddress,
        String defaultAddressDetail,
        Instant agreedTermsAt,
        Instant agreedPrivacyAt,
        Instant agreedThirdPartyAt,
        Instant phoneVerifiedAt,
        boolean passwordEnabled
) {

    public static UserDto from(AppUser user) {
        return new UserDto(
                user.getId(),
                user.getEmail(),
                user.getName(),
                user.getRole(),
                user.getCreatedAt(),
                user.getPhone(),
                user.getDefaultZip(),
                user.getDefaultAddress(),
                user.getDefaultAddressDetail(),
                user.getAgreedTermsAt(),
                user.getAgreedPrivacyAt(),
                user.getAgreedThirdPartyAt(),
                user.getPhoneVerifiedAt(),
                user.getPasswordHash() != null
        );
    }
}
