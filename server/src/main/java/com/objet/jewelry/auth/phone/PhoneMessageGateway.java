package com.objet.jewelry.auth.phone;
import java.util.UUID;
public interface PhoneMessageGateway {
    boolean enabled();
    void sendCode(UUID requestId, String phone, String code, int expiresInSeconds);
}
