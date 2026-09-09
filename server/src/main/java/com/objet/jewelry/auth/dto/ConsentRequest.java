package com.objet.jewelry.auth.dto;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotNull;

public record ConsentRequest(
        @NotNull @AssertTrue(message = "이용약관에 동의해 주세요.") Boolean agreedTerms,
        @NotNull @AssertTrue(message = "개인정보 수집·이용에 동의해 주세요.") Boolean agreedPrivacy,
        @NotNull @AssertTrue(message = "제3자 정보 제공에 동의해 주세요.") Boolean agreedThirdParty
) {
}
