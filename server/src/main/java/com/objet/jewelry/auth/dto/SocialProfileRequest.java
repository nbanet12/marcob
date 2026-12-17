package com.objet.jewelry.auth.dto;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record SocialProfileRequest(
        @NotBlank(message = "이름을 입력해 주세요.") @Size(max = 120) String name,
        @NotBlank(message = "이메일을 입력해 주세요.") @Email(message = "이메일 형식이 올바르지 않습니다.") String email,
        @NotNull @AssertTrue(message = "이용약관에 동의해 주세요.") Boolean agreedTerms,
        @NotNull @AssertTrue(message = "개인정보 수집·이용에 동의해 주세요.") Boolean agreedPrivacy,
        @NotNull @AssertTrue(message = "제3자 정보 제공에 동의해 주세요.") Boolean agreedThirdParty
) {
}
