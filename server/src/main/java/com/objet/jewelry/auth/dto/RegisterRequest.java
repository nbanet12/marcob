package com.objet.jewelry.auth.dto;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank @Size(max = 120) String name,
        @NotBlank @Email String email,
        @NotBlank @Size(min = 6, max = 72) String password,
        @NotNull @AssertTrue(message = "이용약관에 동의해 주세요.") Boolean agreedTerms,
        @NotNull @AssertTrue(message = "개인정보 수집·이용에 동의해 주세요.") Boolean agreedPrivacy,
        @NotNull @AssertTrue(message = "제3자 정보 제공에 동의해 주세요.") Boolean agreedThirdParty
) {
    public boolean allRequiredConsents() {
        return Boolean.TRUE.equals(agreedTerms)
                && Boolean.TRUE.equals(agreedPrivacy)
                && Boolean.TRUE.equals(agreedThirdParty);
    }
}