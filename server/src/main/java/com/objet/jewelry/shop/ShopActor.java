package com.objet.jewelry.shop;

import com.objet.jewelry.auth.SecretTokens;
import java.util.UUID;

public record ShopActor(UUID userId, String guestKey) {

    public static ShopActor member(UUID userId, String guestKey) {
        if (userId == null) {
            throw new IllegalArgumentException("userId");
        }
        return new ShopActor(userId, blankToNull(guestKey));
    }

    public static ShopActor guest(String guestKey) {
        String key = blankToNull(guestKey);
        if (key == null) {
            throw new IllegalArgumentException("guestKey");
        }
        return new ShopActor(null, key);
    }

    public boolean isMember() {
        return userId != null;
    }

    public String tossCustomerKey() {
        if (isMember()) {
            return userId.toString().replace("-", "");
        }
        return "g" + SecretTokens.hash(guestKey).substring(0, 32);
    }

    private static String blankToNull(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }
}
